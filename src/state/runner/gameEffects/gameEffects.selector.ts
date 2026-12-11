import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { getScopeRecipients } from "#rules/gameEffects/effectScopeRules.ts"
import { getItemGameEffects, itemEffectsApply } from "#rules/gameEffects/gameEffectUtils.ts"
import { spellEffectsApply } from "#rules/magic/spellSustaining.ts"
import type { SourcedGameEffect } from "#rules/ratings/ratingFormulas.ts"
import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { AdeptPowersSelectors } from "#state/runner/adeptPowers/adeptPowers.selector.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { QualitiesSelectors } from "#state/runner/qualities/qualities.selector.ts"
import { SpellsSelectors } from "#state/runner/spells/spells.selector.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

// Read directly rather than through `ComplexFormsSelectors.selectAll`: that module imports
// `AttrSelectors`, which reads this namespace, and the cycle would break at module load.
const selectComplexForms = createMemoizedSelector(
  ViewerStateSelectors.selectRunner,
  (runner) => runner.complexForms,
)

export namespace SourcedGameEffectSelectors {
  /**
   * Every active GameEffect — from Qualities, Items whose effects apply, Spells whose effects apply, Complex Forms, and Powers —
   * paired with the name of its source, so a rating can show where each modifier came from.
   */
  const selectSources = createMemoizedSelector(
    QualitiesSelectors.selectAll,
    ItemSelectors.selectAll,
    SpellsSelectors.selectAll,
    selectComplexForms,
    AdeptPowersSelectors.selectAll,
    (qualities, items, spells, complexForms, powers): { id: string, name: string, effects?: GameEffectData[] }[] =>
      [
        ...qualities,
        ...Object.values(items).filter(itemEffectsApply).map((item) => ({
          id: item.id,
          name: item.name,
          effects: getItemGameEffects(item),
        })),
        ...spells.filter(spellEffectsApply),
        ...complexForms,
        ...powers,
      ],
  )

  /**
   * Every active GameEffect — from Qualities, Items whose effects apply, Spells whose effects apply, Complex Forms, and Powers —
   * paired with the name of its source, so a rating can show where each modifier came from.
   */
  export const selectAll = createMemoizedSelector(
    selectSources,
    (sources): SourcedGameEffect[] => sources.flatMap((source) =>
      (source.effects ?? []).map((effect) => ({ sourceName: source.name, effect }))),
  )

  /**
   * Like {@link selectAll}, but only the effects whose Scope, worked out from where their source sits in the Runner's
   * Item tree, reaches the Runner itself.
   */
  export const selectAppliedToRunner = createMemoizedSelector(
    selectSources,
    ItemSelectors.selectAll,
    (sources, items): SourcedGameEffect[] => sources.flatMap((source) =>
      (source.effects ?? [])
        .filter((effect) => getScopeRecipients({ sourceId: source.id, scope: effect.scope, items }).includes("runner"))
        .map((effect) => ({ sourceName: source.name, effect }))),
  )
}
