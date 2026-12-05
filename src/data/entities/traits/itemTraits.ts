import { z } from "zod"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemState } from "#data/items/itemState.ts"

import type { EntityOf } from "./entityOf.ts"
import { entityOfSchema } from "./entityOf.ts"
import type { EntityWithCharges } from "./entityWithCharges.ts"
import { EntityWithChargesSchema } from "./entityWithCharges.ts"
import type { EntityWithEffects } from "./entityWithEffects.ts"
import { EntityWithEffectsSchema } from "./entityWithEffects.ts"
import type { EntityWithItems } from "./entityWithItems.ts"
import { EntityWithItemsSchema } from "./entityWithItems.ts"
import type { EntityWithLicense } from "./entityWithLicense.ts"
import { EntityWithLicenseSchema } from "./entityWithLicense.ts"
import type { EntityWithMatrix } from "./entityWithMatrix.ts"
import { EntityWithMatrixSchema } from "./entityWithMatrix.ts"
import type { EntityWithPrice } from "./entityWithPrice.ts"
import { EntityWithPriceSchema } from "./entityWithPrice.ts"
import type { EntityWithQuantity } from "./entityWithQuantity.ts"
import { EntityWithQuantitySchema } from "./entityWithQuantity.ts"
import type { EntityWithRating } from "./entityWithRating.ts"
import { EntityWithRatingSchema } from "./entityWithRating.ts"
import type { EntityWithSource } from "./entityWithSource.ts"
import { EntityWithSourceSchema } from "./entityWithSource.ts"
import type { EntityWithState } from "./entityWithState.ts"
import { entityWithStateSchema } from "./entityWithState.ts"
import type { EntityWithText } from "./entityWithText.ts"
import { EntityWithTextSchema } from "./entityWithText.ts"

/**
 * The traits every Item has, with an optional Rating. `S` is the Item States the Item's type allows.
 * Intersect it with the Item's own discriminants and traits to build a concrete Item type.
 *
 * @example
 * type OtherItemData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.other>
 */
export type ItemTraits<S extends ItemState> =
  & EntityOf<EntityKind.item>
  & EntityWithText
  & EntityWithSource
  & EntityWithEffects
  & EntityWithMatrix
  & EntityWithItems
  & EntityWithPrice
  & EntityWithLicense
  & EntityWithQuantity
  & EntityWithCharges
  & EntityWithState<S>
  & Partial<EntityWithRating>

/**
 * Builds the schema for {@link ItemTraits}, with an optional Rating.
 *
 * @param stateSchema - the schema for the Item States the Item's type allows
 * @returns a schema for the traits every Item has
 * @example
 * const SinDataSchema = z.object({
 *   ...itemTraitsSchema(CarryOnlyStateSchema).shape,
 *   ...typedAsSchema("itemType", z.literal(ItemType.sin)).shape,
 *   ...CredentialSchema.shape,
 * })
 */
export const itemTraitsSchema = <S extends ItemState>(stateSchema: z.ZodType<S>) => z.object({
  ...entityOfSchema(EntityKind.item).shape,
  ...EntityWithTextSchema.shape,
  ...EntityWithSourceSchema.shape,
  ...EntityWithEffectsSchema.shape,
  ...EntityWithMatrixSchema.shape,
  ...EntityWithItemsSchema.shape,
  ...EntityWithPriceSchema.shape,
  ...EntityWithLicenseSchema.shape,
  ...EntityWithQuantitySchema.shape,
  ...EntityWithChargesSchema.shape,
  ...entityWithStateSchema(stateSchema).shape,
  ...EntityWithRatingSchema.partial().shape,
}) satisfies z.ZodType<ItemTraits<S>>
