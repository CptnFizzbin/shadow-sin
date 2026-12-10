import { toArray } from "#common/array/arrayUtils.ts"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import { isEntityWithDamage, isEntityWithQualities } from "#data/entities/entityTraits.ts"
import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { getItemCatalog } from "#data/runner/runnerData.ts"
import { DamageFormulas } from "#rules/damage/damageFormulas.ts"
import type { DiceGroup } from "#rules/dicePool/diceGroup.tsx"
import { keepHighestPerTag } from "#rules/gameEffects/effectTagStacking.ts"
import { getItemGameEffects, itemEffectsApply } from "#rules/gameEffects/gameEffectUtils.ts"
import type { Selector } from "#state/reselect/selectorUtils.ts"
import { createMemoizedSelector, injectOption } from "#state/reselect/selectorUtils.ts"
import { AttrSelectors } from "#state/runner/attributes/attributes.selector.ts"
import { SelectorOptions } from "#state/runner/selectorOptions.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

interface DamageTrackInfo {
  max: number
  current: number
  woundInterval: number
  woundIntervalOffset: number
}

/**
 * The total of the `type` pain tolerance effects on `track` (or on every track) from the Runner's
 * `qualities` and Items whose effects apply. Of the effects sharing a stacking tag, only the
 * highest counts.
 */
function sumPainToleranceEffects(
  runner: RunnerData,
  qualities: { effects?: GameEffectData[] }[],
  type: GameEffectType.lowPainTolerance | GameEffectType.highPainTolerance,
  track: DamageTrackKey,
): number {
  const itemEffects = Object.values(getItemCatalog(runner)).filter(itemEffectsApply).flatMap(getItemGameEffects)
  const effects = [...qualities.flatMap((quality) => quality.effects ?? []), ...itemEffects]
    .filter((effect) => effect.type === type && toArray<string>(effect.target).some((target) => target === track || target === "all"))

  return keepHighestPerTag(effects, {
    getTags: (effect) => effect.tags,
    getValue: (effect) => effect.value,
  }).reduce((sum, effect) => sum + effect.value, 0)
}

export namespace DamageSelectors {
  export const selectWoundIntervalModifier = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithQualities),
    SelectorOptions.damageTrack,
    (runner: RunnerData, entity, track) =>
      sumPainToleranceEffects(runner, entity.qualities, GameEffectType.lowPainTolerance, track),
  )

  export const selectWoundInterval = createMemoizedSelector(
    selectWoundIntervalModifier,
    (intervalMod) => Math.max(1, 3 + intervalMod),
  )

  export const selectWoundIntervalOffset = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithQualities),
    SelectorOptions.damageTrack,
    (runner: RunnerData, entity, track) =>
      sumPainToleranceEffects(runner, entity.qualities, GameEffectType.highPainTolerance, track),
  )

  export const selectWoundModForTrack: Selector<
    { runner: RunnerData, entity: object },
    number,
    { track: DamageTrackKey }
  > = createMemoizedSelector(
    selectWoundInterval,
    selectWoundIntervalOffset,
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithDamage),
    SelectorOptions.damageTrack,
    (woundInterval, intervalOffset, entity, track) => {
      const damage = entity.damage[track]
      return Math.floor(Math.max(0, damage - intervalOffset) / woundInterval)
    },
  )

  export const selectWoundMod = createMemoizedSelector(
    injectOption(selectWoundModForTrack, { track: DamageTrackKey.physical }),
    injectOption(selectWoundModForTrack, { track: DamageTrackKey.stun }),
    (physicalWound, stunWound) => physicalWound + stunWound,
  )

  export const selectDamage = createMemoizedSelector(
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithDamage),
    SelectorOptions.damageTrack,
    (entity, track) => entity.damage[track],
  )

  function createDamageTrackSelector<TState, TOptions extends object | never = never>(
    track: DamageTrackKey,
    attrSelector: Selector<TState, number | undefined, TOptions>,
  ): Selector<TState, DamageTrackInfo, TOptions> {
    return createMemoizedSelector(
      injectOption(selectDamage, { track }),
      (state: TState, options) => {
        const attr = attrSelector(state, options) ?? 0
        return 8 + Math.ceil(attr / 2)
      },
      injectOption(selectWoundInterval, { track }),
      injectOption(selectWoundIntervalOffset, { track }),
      (current, max, woundInterval, woundIntervalOffset) => ({
        max: max,
        current: current,
        woundInterval: woundInterval,
        woundIntervalOffset: woundIntervalOffset,
      }),
    )
  }

  /** Matrix damage-track capacity for the System-rated entity in scope (e.g. an Agent). */
  export const selectMatrixMax = createMemoizedSelector(
    injectOption(AttrSelectors.selectRawValue, { attr: AttributeKey.system }),
    (system) => DamageFormulas.matrixMax({ system }),
  )

  export const track = {
    physical: createDamageTrackSelector(
      DamageTrackKey.physical,
      injectOption(AttrSelectors.selectRawValue, { attr: AttributeKey.body }),
    ),
    stun: createDamageTrackSelector(
      DamageTrackKey.stun,
      injectOption(AttrSelectors.selectRawValue, { attr: AttributeKey.willpower }),
    ),
    matrix: createDamageTrackSelector(
      DamageTrackKey.matrix,
      SelectorOptions.damageSystem,
    ),
  }

  // The `DiceGroups` member below shares this name, so it reads the number through an alias.
  const selectWoundModValue = selectWoundMod

  /** The Dice Groups damage contributes to a dice pool. See `createDicePoolSelector`. */
  export namespace DiceGroups {
    /** The Wound Modifier as a penalty, or none while uninjured. */
    export const selectWoundMod = createMemoizedSelector(
      selectWoundModValue,
      (woundMod): DiceGroup[] => woundMod === 0 ? [] : [{ name: "Wound", size: -woundMod, type: "penalty" }],
    )
  }
}
