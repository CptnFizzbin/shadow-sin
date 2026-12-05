import { z } from "zod"

import type { Credential } from "#data/entities/entityTraits.ts"
import { CredentialSchema } from "#data/entities/entityTraits.ts"
import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import { itemTraitsSchema } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"
import { typedAsSchema } from "#data/entities/traits/typedAs.ts"

import type { ItemData } from "./itemData.ts"
import type { CarryOnlyState } from "./itemState.ts"
import { CarryOnlyStateSchema } from "./itemState.ts"
import { ItemType } from "./itemType.ts"

/**
 * A held identity. `isReal: true` is a Real SIN — issued by a government, never rolled — while
 * `isReal: false` is a fake SIN carrying a forgery-quality `rating`. See GLOSSARY.md's **SIN** glossary entry.
 */
export type SinData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.sin> & Credential

export function isSinData(item: ItemData): item is SinData {
  return item.itemType === ItemType.sin
}

export const SinDataSchema = z.object({
  ...itemTraitsSchema(CarryOnlyStateSchema).shape,
  ...typedAsSchema("itemType", z.literal(ItemType.sin)).shape,
  ...CredentialSchema.shape,
  name: z.string().min(1, "Name is required"),
}) satisfies z.ZodType<SinData>
