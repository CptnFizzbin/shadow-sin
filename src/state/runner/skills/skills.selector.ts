import { isEntityWithSkills } from "#data/entities/traits/entityWithSkills.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import { isRunner } from "#data/runner/runnerData.ts"
import type { SkillInfo } from "#data/skills/skillInfo.ts"
import type { SkillKey } from "#data/skills/skillKey.ts"
import { skillList } from "#data/skills/skillList.ts"
import type { DiceGroup } from "#rules/dicePool/diceGroup.tsx"
import { ratingDiceGroup } from "#rules/dicePool/diceGroup.tsx"
import { DicePoolFormulas } from "#rules/dicePool/dicePoolFormulas.ts"
import { specializationCoversPoolSubTarget } from "#rules/magic/poolSubTargetSpecialization.ts"
import type { RatingBreakdown, RatingModifier, SourcedGameEffect } from "#rules/ratings/ratingFormulas.ts"
import { RatingFormulas } from "#rules/ratings/ratingFormulas.ts"
import { SRC } from "#rules/systemValues/systemValues.ts"
import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { BiologySelectors } from "#state/runner/biology/biology.selector.ts"
import type { GameEffectsState } from "#state/runner/gameEffects/useGameEffects.ts"
import { GameEffectSelectors } from "#state/runner/gameEffects/useGameEffects.ts"
import { SelectorOptions } from "#state/runner/selectorOptions.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

const NO_GROUPS: DiceGroup[] = []

/** A flat Specialization (or lingo) bonus group, or none when no `specialization` is given. */
const flatSpecializationGroups = (label: string, specialization: string | undefined): DiceGroup[] =>
  specialization
    ? [{ name: `${label}: ${specialization}`, size: SRC.Skills.Specialization.Modifier, type: "bonus" }]
    : NO_GROUPS

export namespace SkillsSelectors {

  export const selectActiveSkills = createMemoizedSelector(
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithSkills),
    (entity) => entity.skills.activeSkills,
  )

  export const selectSkillGroups = createMemoizedSelector(
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithSkills),
    (entity) => entity.skills.skillGroups,
  )

  export const selectKnowledgeSkills = createMemoizedSelector(
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithSkills),
    (entity) => entity.skills.knowledgeSkills,
  )

  export const selectLanguageSkills = createMemoizedSelector(
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithSkills),
    (entity) => entity.skills.languageSkills,
  )

  export const selectAllowedActive = createMemoizedSelector(
    BiologySelectors.selectAwakening,
    (awakeningType) => {
      const skillEntries = Object.entries(skillList)
        .filter(([_, info]) => {
          if (!info.awakening) return true
          return info.awakening.includes(awakeningType)
        })

      return Object.fromEntries(skillEntries) as Partial<Record<SkillKey, SkillInfo>>
    },
  )

  /** The rating for `skill` before any modifiers apply: the higher of its own rating and its skill group's. */
  export const selectRawValue = createMemoizedSelector(
    selectActiveSkills,
    selectSkillGroups,
    SelectorOptions.skill,
    (activeSkills, skillGroups, skill): number => {
      const skillInfo = skillList[skill]
      const skillRating = activeSkills.find((s) => s.name === skill)?.rating ?? 0
      const groupRating = skillGroups.find((g) => g.name === skillInfo.group)?.rating ?? 0
      return Math.max(skillRating, groupRating, 0)
    },
  )

  /** @deprecated - use {@link selectRawValue} (before modifiers) or {@link selectRating} (after) instead */
  export const selectValue = (state: { entity: object }, { skillName }: { skillName: SkillKey }): number =>
    selectRawValue(state, { skill: skillName })

  /** The GameEffects reaching the Runner, named after their sources — the Runner is what skills belong to. */
  const selectRunnerSourcedEffects = createMemoizedSelector(
    (state: GameEffectsState) =>
      GameEffectSelectors.selectAppliedTo(state, { appliedTo: "runner" }),
    (appliedEffects): SourcedGameEffect[] =>
      appliedEffects.map((effect) => ({ sourceName: effect.sourceName, effect })),
  )

  const selectModifiers = createMemoizedSelector(
    ViewerStateSelectors.selectEntity,
    selectRunnerSourcedEffects,
    SelectorOptions.skill,
    (entity, sourcedEffects, skill): RatingModifier[] =>
      // GameEffects belong to the Runner, so they only modify the Runner's own skills.
      isRunner(entity)
        ? RatingFormulas.getModifiers({ sourcedEffects, type: GameEffectType.skillMod, target: skill })
        : [],
  )

  /** The rating for `skill` with the raw value and named modifiers it was computed from. */
  export const selectRatingBreakdown = createMemoizedSelector(
    selectRawValue,
    selectModifiers,
    (rawValue, modifiers): RatingBreakdown => RatingFormulas.getSkillRating({ rawValue, modifiers }),
  )

  /** The rating for `skill` used in tests and dice pools: its raw value plus active `skillMod` modifiers. */
  export const selectRating = createMemoizedSelector(
    selectRatingBreakdown,
    (breakdown) => breakdown.rating,
  )

  /**
   * A Specialization's bonus for `skill` with the named `skillSpecializationMod` modifiers that
   * add to it. Empty when no `specialization` is given.
   */
  export const selectSpecializationBreakdown = createMemoizedSelector(
    ViewerStateSelectors.selectEntity,
    selectRunnerSourcedEffects,
    SelectorOptions.skill,
    SelectorOptions.specialization,
    (entity, sourcedEffects, skill, specialization): RatingBreakdown | undefined => {
      if (!specialization) return undefined
      const modifiers = isRunner(entity)
        ? RatingFormulas.getModifiers({
            sourcedEffects,
            type: GameEffectType.skillSpecializationMod,
            target: skill,
            subTarget: specialization,
          })
        : []
      return RatingFormulas.getSkillRating({ rawValue: SRC.Skills.Specialization.Modifier, modifiers })
    },
  )

  export const selectSpecialization = createMemoizedSelector(
    selectActiveSkills,
    SelectorOptions.skillName,
    (activeSkills, skillName) => activeSkills.find((s) => s.name === skillName)?.specialization,
  )

  export const selectActiveSkill = createMemoizedSelector(
    selectActiveSkills,
    SelectorOptions.skillName,
    selectValue,
    (activeSkills, skill, value) => {
      const skillData = activeSkills.find((s) => s.name === skill)
      return {
        name: skill,
        rating: skillData?.rating ?? 0,
        specialization: skillData?.specialization,
        attr: skillList[skill].attr,
        value: value,
      }
    },
  )

  /** The Dice Groups Skills contribute to a dice pool. See `createDicePoolSelector`. */
  export namespace DiceGroups {
    /**
     * An Active Skill's Rating, plus a separate Defaulting penalty when the skill is untrained,
     * defaultable, and `excludeDefaulting` isn't set. While defaulting, the skill's own group is
     * listed only when Modifiers give it dice.
     */
    export const selectSkill = createMemoizedSelector(
      selectRatingBreakdown,
      SelectorOptions.skill,
      SelectorOptions.excludeDefaulting,
      (breakdown, skill, excludeDefaulting): DiceGroup[] => {
        const isDefaulting = DicePoolFormulas.isDefaulting({
          rawValue: breakdown.rawValue,
          defaulting: !excludeDefaulting && (skillList[skill].defaultable ?? true),
        })

        const groups: DiceGroup[] = []
        if (!isDefaulting || breakdown.modifiers.length > 0) {
          groups.push(ratingDiceGroup({ name: skill, type: "skill" }, breakdown))
        }
        if (isDefaulting) {
          groups.push({ name: `${skill} - Defaulting`, size: SRC.Skills.Defaulting.Modifier, type: "defaulting" })
        }
        return groups
      },
    )

    /** A Specialization's bonus for `skill`, with its Modifiers, or none when no `specialization` is given. */
    export const selectSpecialization = createMemoizedSelector(
      selectSpecializationBreakdown,
      SelectorOptions.specialization,
      (breakdown, specialization): DiceGroup[] =>
        specialization && breakdown
          ? [ratingDiceGroup({ name: `Specialization: ${specialization}`, type: "bonus" }, breakdown)]
          : NO_GROUPS,
    )

    /**
     * The `skill` Specialization's bonus, but only when the Runner's Specialization covers
     * `poolSubTarget` — the spell category or spirit type the test is rolled for.
     */
    export const selectSpecializationCovering = (
      state: Parameters<typeof selectSpecialization>[0],
      { skill, poolSubTarget }: { skill: SkillKey, poolSubTarget?: string },
    ): DiceGroup[] => {
      const specialization = SkillsSelectors.selectSpecialization(state, { skillName: skill })
      const covers = specializationCoversPoolSubTarget(specialization, poolSubTarget)
      return selectSpecialization(state, { skill, specialization: covers ? specialization : undefined })
    }

    /**
     * A Knowledge Skill's `rating` plus its Specialization bonus when `specialization` is given.
     * Knowledge Skills have no Modifiers yet, so the caller passes the rating in.
     */
    export const selectKnowledgeSkill = createMemoizedSelector(
      SelectorOptions.knowledge,
      SelectorOptions.rating,
      SelectorOptions.specialization,
      (knowledge, rating, specialization): DiceGroup[] => [
        { name: knowledge, size: rating, type: "skill" },
        ...flatSpecializationGroups("Specialization", specialization),
      ],
    )

    /**
     * A Language Skill's `rating` plus its lingo bonus when `lingo` is given. A native Language
     * contributes no rating dice — it always succeeds automatically.
     */
    export const selectLanguageSkill = createMemoizedSelector(
      SelectorOptions.language,
      SelectorOptions.isNative,
      SelectorOptions.rating,
      SelectorOptions.lingo,
      (language, isNative, rating, lingo): DiceGroup[] => [
        { name: language, size: isNative ? 0 : rating, type: "skill" },
        ...flatSpecializationGroups("Lingo", lingo),
      ],
    )
  }
}
