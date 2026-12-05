import { z } from "zod"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import { entityOfSchema } from "#data/entities/traits/entityOf.ts"
import type { EntityWithEffects } from "#data/entities/traits/entityWithEffects.ts"
import { EntityWithEffectsSchema } from "#data/entities/traits/entityWithEffects.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import { EntityWithRatingSchema } from "#data/entities/traits/entityWithRating.ts"
import type { EntityWithSource } from "#data/entities/traits/entityWithSource.ts"
import { EntityWithSourceSchema } from "#data/entities/traits/entityWithSource.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"
import { EntityWithTextSchema } from "#data/entities/traits/entityWithText.ts"

/** The fields only an Adept Power has. */
type EntityWithFieldsForAdeptPower = {
  /** The Power Points each Rating costs. */
  costPerRating: number
}

const EntityWithFieldsForAdeptPowerSchema = z.object({
  costPerRating: z.number().min(0, "Cost per rating must be 0 or greater"),
}) satisfies z.ZodType<EntityWithFieldsForAdeptPower>

/** An Adept Power and the Game Effects it grants. */
export type AdeptPowerData =
  & EntityOf<EntityKind.adeptPower>
  & EntityWithText
  & EntityWithSource
  & EntityWithEffects
  & EntityWithRating
  & EntityWithFieldsForAdeptPower

export const AdeptPowerDataSchema = z.object({
  ...entityOfSchema(EntityKind.adeptPower).shape,
  ...EntityWithTextSchema.shape,
  ...EntityWithSourceSchema.shape,
  ...EntityWithEffectsSchema.shape,
  ...EntityWithRatingSchema.shape,
  ...EntityWithFieldsForAdeptPowerSchema.shape,
  name: z.string().min(1, "Name is required"),
  rating: z.number().int().min(1, "Rating must be at least 1"),
}) satisfies z.ZodType<AdeptPowerData>
