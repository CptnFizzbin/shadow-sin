import { createSelector } from "reselect"

import { toArray } from "#common/array/arrayUtils.ts"
import type { EffectByType, GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import type { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { filterEffectsAppliedTo } from "#rules/gameEffects/effectScopeResolution.ts"
import { keepHighestPerTag } from "#rules/gameEffects/effectTagStacking.ts"
import { filterByEffectType, getItemGameEffects, itemEffectsApply } from "#rules/gameEffects/gameEffectUtils.ts"
import { spellEffectsApply } from "#rules/magic/spellSustaining.ts"
import type { Selector } from "#state/reselect/selectorUtils.ts"
import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { AdeptPowersSelectors } from "#state/runner/adeptPowers/adeptPowers.selector.ts"
import { ComplexFormsSelectors } from "#state/runner/complexForms/complexForms.selector.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { QualitiesSelectors } from "#state/runner/qualities/qualities.selector.ts"
import { SelectorOptions } from "#state/runner/selectorOptions.ts"
import { SpellsSelectors } from "#state/runner/spells/spells.selector.ts"

/** A GameEffect tagged with the id of the Quality, Item, Spell, Complex Form, or Power that grants it. */
type TaggedGameEffect = GameEffectData & { sourceId: string }

function getGameEffects(source: { id: string, effects?: GameEffectData[] }): TaggedGameEffect[] {
  return (source.effects ?? []).map((effect) => ({ ...effect, sourceId: source.id }))
}

/** `items` is only pulled in for `ItemSelectors.selectAll` — see docs/adr/0014-selector-input-decomposition.md
 *  on why a multi-source selector intersects the wrapper shapes it needs instead of taking bare `RunnerData`. */
export type GameEffectsState = { runner: RunnerData } & { items: ItemCatalog }

const selectAll: Selector<GameEffectsState, TaggedGameEffect[]> = createSelector(
  [
    QualitiesSelectors.selectAll,
    ItemSelectors.selectAll,
    SpellsSelectors.selectAll,
    ComplexFormsSelectors.selectAll,
    AdeptPowersSelectors.selectAll,
  ],
  (qualities, items, spells, complexForms, powers): TaggedGameEffect[] => {
    return [
      ...qualities,
      ...Object.values(items).filter(itemEffectsApply).map((item) => ({ id: item.id, effects: getItemGameEffects(item) })),
      ...spells.filter(spellEffectsApply),
      ...complexForms,
      ...powers,
    ].flatMap(getGameEffects)
  },
)

interface GameEffectsByTypeSelector {
  <TType extends GameEffectType>(
    state: GameEffectsState,
    options: { gameEffectType: TType },
  ): (EffectByType[TType] & { sourceId: string })[]
}

const selectGrantedBy = createMemoizedSelector(
  selectAll,
  SelectorOptions.sourceId,
  (allEffects, sourceId): TaggedGameEffect[] => allEffects.filter((effect) => effect.sourceId === sourceId),
)

const selectAppliedTo = createMemoizedSelector(
  selectAll,
  ItemSelectors.selectAll,
  SelectorOptions.effectTarget,
  (allEffects, items, target): TaggedGameEffect[] => filterEffectsAppliedTo(items, allEffects, target),
)

export const GameEffectSelectors = {
  selectAll,

  /** The effects a single source (Item, Quality, Spell, Complex Form, or Power) carries as its own, while they apply. */
  selectGrantedBy,

  /**
   * The effects that land on `target` — an Item id, or `"runner"` — once every source's Scope is
   * resolved against the Runner's Item tree.
   */
  selectAppliedTo,

  /**
   * `createMemoizedSelector` infers `options.gameEffectType` as the full `GameEffectType` union,
   * so its return type is the full `GameEffectData` union rather than the narrower
   * `EffectByType[TType][]` each call site actually gets back — the single `as` below asserts what
   * `filterByEffectType` already guarantees at runtime for any concrete `TType` (see AGENTS.md §
   * Type assertions).
   */
  selectByType: createMemoizedSelector(
    selectAll,
    SelectorOptions.gameEffectType,
    // Effects sharing a stacking tag only compete when they modify the same target.
    (allEffects, gameEffectType) => keepHighestPerTag(allEffects.filter(filterByEffectType(gameEffectType)), {
      getTags: (effect) => effect.tags,
      getValue: (effect) => effect.value,
      getGroupKey: (effect) => JSON.stringify([toArray<string>(effect.target).toSorted(), effect.subTarget]),
    }),
  ) as GameEffectsByTypeSelector,
}
