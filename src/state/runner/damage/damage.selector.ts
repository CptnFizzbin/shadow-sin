import { toArray } from "#common/array/arrayUtils.ts"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import { isEntityWithDamage } from "#data/entities/entityTraits.ts"
import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import { DamageFormulas } from "#rules/damage/damageFormulas.ts"
import type { DiceGroup } from "#rules/dicePool/diceGroup.tsx"
import { keepHighestPerTag } from "#rules/gameEffects/effectTagStacking.ts"
import type { Selector } from "#state/reselect/selectorUtils.ts"
import { createMemoizedSelector, injectOption } from "#state/reselect/selectorUtils.ts"
import { AttrSelectors } from "#state/runner/attributes/attributes.selector.ts"
import type { GameEffectsState } from "#state/runner/gameEffects/useGameEffects.ts"
import { GameEffectSelectors } from "#state/runner/gameEffects/useGameEffects.ts"
import { SelectorOptions } from "#state/runner/selectorOptions.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

interface DamageTrackInfo {
  max: number
  current: number
  woundInterval: number
  woundIntervalOffset: number
}

/**
 * The total of the `type` pain tolerance effects on `track` (or on every track) among the GameEffects reaching the
 * Runner. Of the effects sharing a stacking tag, only the highest counts.
 */
function sumPainToleranceEffects(
  appliedEffects: GameEffectData[],
  type: GameEffectType.lowPainTolerance | GameEffectType.highPainTolerance,
  track: DamageTrackKey,
): number {
  const effects = appliedEffects
    .filter((effect) => effect.type === type && toArray<string>(effect.target).some((target) => target === track || target === "all"))

  return keepHighestPerTag(effects, {
    getTags: (effect) => effect.tags,
    getValue: (effect) => effect.value,
  }).reduce((sum, effect) => sum + effect.value, 0)
}

const selectRunnerEffects = (state: Parameters<typeof GameEffectSelectors.selectAppliedTo>[0]) =>
  GameEffectSelectors.selectAppliedTo(state, { appliedTo: "runner" })

export namespace DamageSelectors {
  export const selectWoundIntervalModifier = createMemoizedSelector(
    selectRunnerEffects,
    SelectorOptions.damageTrack,
    (appliedEffects, track) => sumPainToleranceEffects(appliedEffects, GameEffectType.lowPainTolerance, track),
  )

  export const selectWoundInterval = createMemoizedSelector(
    selectWoundIntervalModifier,
    (intervalMod) => Math.max(1, 3 + intervalMod),
  )

  export const selectWoundIntervalOffset = createMemoizedSelector(
    selectRunnerEffects,
    SelectorOptions.damageTrack,
    (appliedEffects, track) => sumPainToleranceEffects(appliedEffects, GameEffectType.highPainTolerance, track),
  )

  export const selectWoundModForTrack: Selector<
    GameEffectsState & { entity: object },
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
