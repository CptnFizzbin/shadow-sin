import type { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import type { EntityWithEffects } from "#data/entities/traits/entityWithEffects.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { EntityWithSource } from "#data/entities/traits/entityWithSource.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

/** Whether a Quality is a positive (costs BP) or a negative (grants BP) one. */
export type QualityPolarity = "positive" | "negative"

/** The fields only a Quality has. */
type EntityWithFieldsForQuality = {
  bpValue?: number
  incompatibleWith?: string[]
}

/** A positive or negative Quality a Runner has. */
export type QualityData =
  & EntityOf<EntityKind.quality>
  & TypedAs<"polarity", QualityPolarity>
  & EntityWithText
  & EntityWithSource
  & EntityWithEffects
  & Partial<EntityWithRating>
  & EntityWithFieldsForQuality
