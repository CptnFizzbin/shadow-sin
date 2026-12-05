import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { ItemData } from "./itemData.ts"
import type { EquippableState } from "./itemState.ts"
import { ItemType } from "./itemType.ts"

export enum ArmorRatingType {
  ballistic = "ballistic",
  impact = "impact",
}

export interface ArmorRating {
  [ArmorRatingType.ballistic]: number
  [ArmorRatingType.impact]: number
}

/** The fields only an Armor has. */
type EntityWithFieldsForArmor = {
  ballistic: number
  impact: number
  /**
   * Base armor doesn't stack — only the highest-rated base armor applies.
   * Modifier armor (e.g. helmets, shields) stacks additively on top of the base.
   */
  isModifier?: boolean
  /** How far each rating has been degraded; the armor's effective rating is its rating minus this, never below 0. */
  armorDamage?: ArmorRating
}

export type ArmorData =
  & ItemTraits<EquippableState>
  & TypedAs<"itemType", ItemType.armor>
  & EntityWithFieldsForArmor

export function isArmorData(item: ItemData): item is ArmorData {
  return item.itemType === ItemType.armor
}
