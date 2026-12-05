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
 * Authorizes a Restricted item, attached to a SIN (`items.parentId`). `isReal: true` is a Real
 * Licence — free, unrestricted, never rolled — matching its SIN's reality; `isReal: false` is a
 * fake Licence carrying a forgery-quality `rating`. See GLOSSARY.md's **Licence** glossary entry.
 */
export type LicenseData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.license> & Credential

export function isLicenseData(item: ItemData): item is LicenseData {
  return item.itemType === ItemType.license
}

export const LicenseDataSchema = z.object({
  ...itemTraitsSchema(CarryOnlyStateSchema).shape,
  ...typedAsSchema("itemType", z.literal(ItemType.license)).shape,
  ...CredentialSchema.shape,
  name: z.string().min(1, "Name is required"),
}) satisfies z.ZodType<LicenseData>
