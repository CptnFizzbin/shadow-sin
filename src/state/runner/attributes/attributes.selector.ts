import type {
  AttributeCatalog,
  AttributeInfoCatalog,
  EntityAttributeCatalog,
} from "#data/attributes/attributeCatalog.ts"
import type { EntityAttributeInfo } from "#data/attributes/attributeInfo.ts"
import { AttributeKey, AttributeLabels } from "#data/attributes/attributeKey.ts"
import { MetatypeType } from "#data/biology/metatypeData.ts"
import type { EntityBase, EntityWithAttrs } from "#data/entities/entityTraits.ts"
import { isEntityWithAttrs } from "#data/entities/entityTraits.ts"
import { isEntityWithBiology } from "#data/entities/traits/entityWithBiology.ts"
import { resolveFlagValue } from "#data/featureFlags/featureFlagsData.ts"
import { optionalRules } from "#data/featureFlags/optionalRules.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import { isMatrixNode } from "#data/matrix/matrixNodeData.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { isRunner } from "#data/runner/runnerData.ts"
import { AiAttrFormulas } from "#rules/attributes/aiAttrFormulas.ts"
import { attrAugmentedMax } from "#rules/attributes/attributeFormulas.ts"
import type { DiceGroup } from "#rules/dicePool/diceGroup.tsx"
import { ratingDiceGroup } from "#rules/dicePool/diceGroup.tsx"
import { calculateEncumbrancePenalty, isEncumberedAttribute } from "#rules/items/encumbranceUtils.ts"
import { BASE_ESSENCE, getEssenceSpent } from "#rules/items/implantUtils.ts"
import { ActiveCommlinkFormulas } from "#rules/matrix/activeCommlinkFormulas.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"
import type { RatingBreakdown, RatingModifier } from "#rules/ratings/ratingFormulas.ts"
import { RatingFormulas } from "#rules/ratings/ratingFormulas.ts"
import type { Selector } from "#state/reselect/selectorUtils.ts"
import { createMemoizedSelector, injectOption } from "#state/reselect/selectorUtils.ts"
import { BiologySelectors } from "#state/runner/biology/biology.selector.ts"
import { FeatureFlagSelectors } from "#state/runner/featureFlags/featureFlags.selector.ts"
import { SourcedGameEffectSelectors } from "#state/runner/gameEffects/gameEffects.selector.ts"
import { MatrixSelectors } from "#state/runner/gameState/matrix/matrix.selector.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { SelectorOptions } from "#state/runner/selectorOptions.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

export namespace AttrSelectors {
  export type AttrSelector<TReturn, TOptions extends object | never = never> = Selector<{
    entity: EntityBase & EntityWithAttrs
  }, TReturn, TOptions>

  export const selectAllRaw = createMemoizedSelector(
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithAttrs),
    (entity) => entity.attributes,
  )

  /** The raw stored value for `key`, or `0` if unset — before modifiers, drugs, or game effects apply. */
  export const selectBase = createMemoizedSelector(
    selectAllRaw,
    SelectorOptions.key.attr,
    (attributes, key) => attributes[key] ?? 0,
  )

  /** Whole points of Essence the Runner has spent on Implanted implants. */
  export const selectEssenceSpent = createMemoizedSelector(
    ItemSelectors.Implants.selectImplanted,
    (implants) => getEssenceSpent(implants),
  )

  /**
   * The value for `attr` before any modifiers apply, or `0` if unset or inapplicable. For most
   * entities this is the stored value; a Matrix node reads its matrix attributes, an AI Runner
   * derives its Matrix attributes, and any other Runner takes them from their Active Commlink. A
   * Runner's Essence and Magic are each reduced by the Essence spent on Implanted implants (see
   * {@link selectEssenceSpent}).
   */
  export const selectRawValue = createMemoizedSelector(
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithAttrs),
    selectAllRaw,
    selectEssenceSpent,
    ViewerStateSelectors.selectItems,
    SelectorOptions.attr,
    (entity, attrs, essenceSpent, items, attr): number => {
      if (isMatrixNode(entity)) {
        return MatrixNodeFormulas.isMatrixAttribute(attr)
          ? MatrixNodeFormulas.getAttribute(entity, attr)
          : entity.attributes[attr] ?? 0
      }

      if (isRunner(entity) && isEntityWithBiology(entity)) {
        if (ActiveCommlinkFormulas.hasActiveCommlinkSlot(entity.biology.metatype)) {
          if (MatrixNodeFormulas.isMatrixAttribute(attr)) {
            const commlinkId = (entity as RunnerData).gameState.matrix.activeCommlinkId
            const commlink = ActiveCommlinkFormulas.resolveNode(items, commlinkId)
            return commlink ? MatrixNodeFormulas.getAttribute(commlink, attr) : 0
          }
          switch (attr) {
            case AttributeKey.essence:
              return Math.max(0, BASE_ESSENCE - essenceSpent)
            case AttributeKey.magic:
              return Math.max(0, (attrs[attr] ?? 0) - essenceSpent)
            default:
              return attrs[attr] ?? 0
          }
        }
        if (attr === AttributeKey.essence) return 0

        const activeNode = MatrixSelectors.selectActiveNode({ runner: entity as RunnerData })

        switch (attr) {
          case AttributeKey.response:
            if (!activeNode) return 0
            return AiAttrFormulas.getResponse({ activeNode })
          case AttributeKey.signal:
            if (!activeNode) return 0
            return AiAttrFormulas.getSignal({ activeNode })
          case AttributeKey.system:
            return AiAttrFormulas.getSystem({
              intuition: attrs[AttributeKey.intuition] ?? 0,
              logic: attrs[AttributeKey.logic] ?? 0,
            })
          case AttributeKey.firewall:
            return AiAttrFormulas.getFirewall({
              willpower: attrs[AttributeKey.willpower] ?? 0,
              charisma: attrs[AttributeKey.charisma] ?? 0,
            })
          default:
            return attrs[attr] ?? 0
        }
      }

      return attrs[attr] ?? 0
    },
  )

  /** @deprecated - use {@link selectRawValue} (before modifiers) or {@link selectRating} (after) instead */
  export const selectValue = (state: { entity: object, items: ItemCatalog }, { key }: { key: AttributeKey }): number =>
    selectRawValue(state, { attr: key })

  const selectModifiers = createMemoizedSelector(
    ViewerStateSelectors.selectEntity,
    SourcedGameEffectSelectors.selectAll,
    SelectorOptions.attr,
    (entity, sourcedEffects, attr): RatingModifier[] =>
      // GameEffects belong to the Runner, so they only modify the Runner's own attributes — not
      // those of an Agent or other entity in scope.
      isRunner(entity)
        ? RatingFormulas.getModifiers({ sourcedEffects, type: GameEffectType.attrMod, target: attr })
        : [],
  )

  const selectAugmentedMax = (state: { entity: object, runner: RunnerData }, { attr }: { attr: AttributeKey }) =>
    isRunner(state.entity) && selectBounds(state)[attr]
      ? attrAugmentedMax(selectBounds(state), attr)
      : undefined

  const selectPenalties = createMemoizedSelector(
    ViewerStateSelectors.selectEntity,
    ItemSelectors.Armor.selectBulk,
    injectOption(selectRawValue, { attr: AttributeKey.body }),
    FeatureFlagSelectors.selectAll,
    SelectorOptions.attr,
    (entity, bulk, body, featureFlags, attr): RatingModifier[] => {
      const isEncumbranceEnabled = resolveFlagValue(featureFlags, optionalRules["items.armor.encumbrance"])
      // Worn armor belongs to the Runner, so it only encumbers the Runner's own attributes.
      if (!isEncumbranceEnabled || !isRunner(entity) || !isEncumberedAttribute(attr)) return []
      const penalty = calculateEncumbrancePenalty(bulk.ballistic, bulk.impact, body)
      return penalty === 0 ? [] : [{ name: "Encumbrance", value: -penalty }]
    },
  )

  /** The rating for `attr` with the raw value and named modifiers it was computed from. */
  export const selectRatingBreakdown = createMemoizedSelector(
    selectRawValue,
    selectModifiers,
    selectAugmentedMax,
    selectPenalties,
    (rawValue, modifiers, augmentedMax, penalties): RatingBreakdown =>
      RatingFormulas.getAttrRating({ rawValue, modifiers, augmentedMax, penalties }),
  )

  /**
   * The rating for `attr` used in tests and dice pools: its raw value plus active modifiers, capped
   * at the augmented maximum, less any Encumbrance penalty.
   */
  export const selectRating = createMemoizedSelector(
    selectRatingBreakdown,
    (breakdown) => breakdown.rating,
  )

  /**
   * Every attribute's rating (see {@link selectRating}) — including modifiers from Qualities, Items,
   * Spells, Complex Forms, and Powers such as Adept Powers — keyed by attribute.
   */
  export const selectAllRatings = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithAttrs),
    ViewerStateSelectors.selectItems,
    (runner, entity, items): AttributeCatalog => {
      const scope = { runner, entity, items }
      return Object.fromEntries(
        Object.values(AttributeKey).map((attr) => [attr, selectRating(scope, { attr })]),
      )
    },
  )

  export const forAttr = (attr: AttributeKey) => ({
    selectBase: injectOption(selectBase, { key: attr }),
    /** @deprecated - use `selectRawValue` or `selectRating` instead */
    selectValue: injectOption(selectValue, { key: attr }),
    selectRawValue: injectOption(selectRawValue, { attr }),
    selectRating: injectOption(selectRating, { attr }),
  })

  export const selectBounds = createMemoizedSelector(
    BiologySelectors.selectMetatypeInfo,
    BiologySelectors.selectAwakeningInfo,
    (metatype, awakening): AttributeInfoCatalog => ({
      ...metatype.attributes,
      ...awakening.attributes,
    }),
  )

  export const selectAllInfo = createMemoizedSelector(
    selectBounds,
    ViewerStateSelectors.selectEntity.withTrait(isEntityWithAttrs),
    ViewerStateSelectors.selectItems,
    BiologySelectors.selectMetatype,
    (bounds, entity, items, metatypeName): Required<EntityAttributeCatalog> => {
      const allAttrs = Object.values(AttributeKey) as AttributeKey[]

      const attrCatalog = Object.fromEntries(
        allAttrs.map((attrKey) => {
          const baseBounds = bounds[attrKey] ?? {
            attr: attrKey,
            min: 0,
            max: 0,
            augMax: 0,
          }

          const base = selectBase({ entity }, { key: attrKey })
          const value = selectValue({ entity, items }, { key: attrKey })

          const catalogEntry = {
            ...baseBounds,
            base: base,
            baseValue: base,
            value: value,
            current: value,
          } satisfies EntityAttributeInfo

          return [attrKey, catalogEntry]
        }),
      ) as Required<EntityAttributeCatalog>

      attrCatalog[AttributeKey.essence].computed = true

      if (metatypeName === MetatypeType.AI) {
        attrCatalog[AttributeKey.signal].computed = true
        attrCatalog[AttributeKey.response].computed = true
        attrCatalog[AttributeKey.system].computed = true
        attrCatalog[AttributeKey.firewall].computed = true
        attrCatalog[AttributeKey.edge].max = AiAttrFormulas.getRating({
          charisma: attrCatalog[AttributeKey.charisma].value,
          intuition: attrCatalog[AttributeKey.intuition].value,
          logic: attrCatalog[AttributeKey.logic].value,
          willpower: attrCatalog[AttributeKey.willpower].value,
        })
      }

      Object.keys(attrCatalog).forEach((attrKey) => {
        const attr = attrCatalog[attrKey as AttributeKey]
        if (!attr.augMax || attr.augMax <= attr.max) {
          attr.augMax = attr.max
        }
      })

      return attrCatalog
    },
  )

  export const selectAll = createMemoizedSelector(
    selectAllInfo,
    (attrs): AttributeCatalog => Object.fromEntries(
      Object.entries(attrs).map(([key, info]) => [key, info.value]),
    ),
  )

  export const selectInfo = createMemoizedSelector(
    selectAllInfo,
    SelectorOptions.key.attr,
    (allInfo, key) => allInfo[key] ?? {
      min: 0,
      max: 0,
      augMax: 0,
    },
  )

  export const selectHasMaxxed = createMemoizedSelector(
    selectAllInfo,
    (attrs) => Object.values(attrs)
      .filter((info) => !info.computed)
      // Essence lost to implants mustn't un-max a bought Magic.
      .map((info) => ({ max: Math.max(info.max), value: info.base ?? 0 }))
      .filter(({ max, value }) => max >= 1 && value >= 1)
      .some((info) => info.value >= info.max),
  )

  /** The Dice Groups Attributes contribute to a dice pool. See `createDicePoolSelector`. */
  export namespace DiceGroups {
    /** An Attribute's Rating — including the Encumbrance penalty, for Agility and Reaction. */
    export const selectAttr = createMemoizedSelector(
      selectRatingBreakdown,
      SelectorOptions.attr,
      (breakdown, attr): DiceGroup[] => [ratingDiceGroup({ name: AttributeLabels[attr], type: "attribute" }, breakdown)],
    )
  }
}
