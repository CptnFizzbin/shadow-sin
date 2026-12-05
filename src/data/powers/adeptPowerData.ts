import { z } from "zod"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import type { EntityWithEffects } from "#data/entities/traits/entityWithEffects.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { EntityWithSource } from "#data/entities/traits/entityWithSource.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"
import { GameEffectDataSchema } from "#data/gameEffects/gameEffectData.ts"
import { SourceDataSchema } from "#data/source/sourceData.ts"

/** The fields only an Adept Power has. */
type EntityWithFieldsForAdeptPower = {
  /** The Power Points each Rating costs. */
  costPerRating: number
}

/** An Adept Power and the Game Effects it grants. */
// TODO: drop `type` in favour of `kind` (stage 3 of docs/features/0024-entity-trait-composition.md).
export type AdeptPowerData =
  & EntityOf<EntityKind.adeptPower>
  & TypedAs<"type", "adeptPower">
  & EntityWithText
  & EntityWithSource
  & EntityWithEffects
  & EntityWithRating
  & EntityWithFieldsForAdeptPower

/**
 * Zod schema for validating AdeptPowerData.
 */
export const AdeptPowerDataSchema = z.object({
  kind: z.literal(EntityKind.adeptPower),
  type: z.literal("adeptPower"),
  id: z.uuid(),
  name: z.string().min(1, "Name is required"),
  rating: z.number().int().min(1, "Rating must be at least 1"),
  costPerRating: z.number().min(0, "Cost per rating must be 0 or greater"),
  description: z.string().optional(),
  source: SourceDataSchema.optional(),
  effects: z.array(GameEffectDataSchema).optional(),
}) satisfies z.ZodType<AdeptPowerData>
