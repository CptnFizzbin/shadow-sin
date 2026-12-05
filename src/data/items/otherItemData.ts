import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { EquippableState } from "./itemState.ts"
import type { ItemType } from "./itemType.ts"

/** Gear that fits no other Item type. */
export type OtherItemData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.other>
