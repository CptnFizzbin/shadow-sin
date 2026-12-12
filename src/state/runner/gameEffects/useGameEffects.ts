import { createSelector } from "reselect"

import { toArray } from "#common/array/arrayUtils.ts"
import type { EffectByType, GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import type { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { getDefaultScope, getScopeRecipients } from "#rules/gameEffects/effectScopeRules.ts"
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

/** A GameEffect tagged with the id and name of the Quality, Item, Spell, Complex Form, or Power that grants it. */
type TaggedGameEffect = GameEffectData & { sourceId: string, sourceName: string }

function getGameEffects(source: { id: string, name: string, effects?: GameEffectData[] }): TaggedGameEffect[] {
  return (source.effects ?? []).map((effect) => ({ ...effect, sourceId: source.id, sourceName: source.name }))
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
      ...Object.values(items).filter(itemEffectsApply).map((item) => ({ id: item.id, name: item.name, effects: getItemGameEffects(item) })),
      ...spells.filter(spellEffectsApply),
      ...complexForms,
      ...powers,
    ].flatMap(getGameEffects)
  },
)

/**
 * The Granted Effects of one source — the Quality, Item, Spell, Complex Form, or Power with id `sourceId` — whether or
 * not they currently apply (an Item that isn't Equipped, Implanted, or Active, a Spell that isn't sustained).
 */
const selectGrantedBy = createMemoizedSelector(
  QualitiesSelectors.selectAll,
  ItemSelectors.selectAll,
  SpellsSelectors.selectAll,
  ComplexFormsSelectors.selectAll,
  AdeptPowersSelectors.selectAll,
  SelectorOptions.sourceId,
  (qualities, items, spells, complexForms, powers, sourceId): TaggedGameEffect[] => {
    const item = items[sourceId]
    if (item) return getGameEffects({ id: item.id, name: item.name, effects: getItemGameEffects(item) })

    const source = [...qualities, ...spells, ...complexForms, ...powers].find((candidate) => candidate.id === sourceId)
    return source ? getGameEffects(source) : []
  },
)

/**
 * The Applied Effects of `appliedTo` — an Item's id, or `"runner"`: every currently applying GameEffect whose Scope,
 * worked out from where its source sits in the Runner's Item tree, reaches it. Stacking tags aren't applied here.
 * An effect with no Scope takes the default for its type.
 */
const selectAppliedTo = createMemoizedSelector(
  selectAll,
  ItemSelectors.selectAll,
  SelectorOptions.appliedTo,
  (allEffects, items, appliedTo): TaggedGameEffect[] => allEffects.filter((effect) =>
    getScopeRecipients({ sourceId: effect.sourceId, scope: effect.scope ?? getDefaultScope(effect.type), items }).includes(appliedTo)),
)

interface GameEffectsByTypeSelector {
  <TType extends GameEffectType>(
    state: GameEffectsState,
    options: { gameEffectType: TType },
  ): (EffectByType[TType] & { sourceId: string })[]
}

export const GameEffectSelectors = {
  selectAll,
  selectGrantedBy,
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
