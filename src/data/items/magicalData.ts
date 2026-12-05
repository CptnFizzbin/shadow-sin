import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"
import type { FocusType } from "#data/magic/focusData.ts"
import type { SpellCategory } from "#data/magic/spellData.ts"
import type { SpiritType } from "#data/magic/spiritData.ts"

import type { ItemData } from "./itemData.ts"
import type { EquippableState } from "./itemState.ts"
import { ItemType } from "./itemType.ts"

/** The kinds of Magical gear. */
export enum MagicalType {
  focus = "focus",
}

export const MagicalTypeLabel: Record<MagicalType, string> = {
  [MagicalType.focus]: "Focus",
}

/** Gear with a magical nature, such as a Focus. */
type MagicalData =
  & ItemTraits<EquippableState>
  & TypedAs<"itemType", ItemType.magical>
  & TypedAs<"magicalType", MagicalType>

/** The fields only a Focus has. */
type EntityWithFieldsForFocus = {
  /** Whether this Focus is Bonded to the Runner. */
  bonded?: boolean
  /** The spell category the Focus is tied to, when its type links to one. */
  spellCategory?: SpellCategory
  /** The spirit type the Focus is tied to, when its type links to one. */
  spiritType?: SpiritType
}

/**
 * A Focus: owning one does nothing by itself. Its Rating is its Force, and is shown as "Force". Once Bonded it can be Equipped (and Stashed) freely,
 * and only a Bonded, Equipped Focus adds its Game Effects.
 */
export type FocusData =
  & ItemTraits<EquippableState>
  & TypedAs<"itemType", ItemType.magical>
  & TypedAs<"magicalType", MagicalType.focus>
  & TypedAs<"focusType", FocusType>
  & EntityWithRating
  & EntityWithFieldsForFocus

function isMagicalData(item: ItemData): item is MagicalData {
  return item.itemType === ItemType.magical
}

export function isFocusData(item: ItemData): item is FocusData {
  return isMagicalData(item) && item.magicalType === MagicalType.focus
}
