import type { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemState } from "#data/items/itemState.ts"

import type { EntityOf } from "./entityOf.ts"
import type { EntityWithCharges } from "./entityWithCharges.ts"
import type { EntityWithEffects } from "./entityWithEffects.ts"
import type { EntityWithItems } from "./entityWithItems.ts"
import type { EntityWithLicense } from "./entityWithLicense.ts"
import type { EntityWithMatrix } from "./entityWithMatrix.ts"
import type { EntityWithPrice } from "./entityWithPrice.ts"
import type { EntityWithQuantity } from "./entityWithQuantity.ts"
import type { EntityWithRating } from "./entityWithRating.ts"
import type { EntityWithSource } from "./entityWithSource.ts"
import type { EntityWithState } from "./entityWithState.ts"
import type { EntityWithText } from "./entityWithText.ts"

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
