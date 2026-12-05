import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { ItemData } from "./itemData.ts"
import type { CarryOnlyState } from "./itemState.ts"
import { ItemType } from "./itemType.ts"

export enum CredstickType {
  standard = "standard",
  silver = "silver",
  gold = "gold",
  platinum = "platinum",
  ebony = "ebony",
}

export const CredstickMaxBalance: Record<CredstickType, number> = {
  [CredstickType.standard]: 5_000,
  [CredstickType.silver]: 20_000,
  [CredstickType.gold]: 100_000,
  [CredstickType.platinum]: 500_000,
  [CredstickType.ebony]: 1_000_000,
}

export const CredstickTypeLabel: Record<CredstickType, string> = {
  [CredstickType.standard]: "Standard",
  [CredstickType.silver]: "Silver",
  [CredstickType.gold]: "Gold",
  [CredstickType.platinum]: "Platinum",
  [CredstickType.ebony]: "Ebony",
}

/** Flat nuyen cost to purchase (certify) a credstick regardless of type */
export const CredstickPurchaseCost = 25

/** The fields only a Credstick has. */
type EntityWithFieldsForCredstick = {
  balance: number
}

export type CredstickData =
  & ItemTraits<CarryOnlyState>
  & TypedAs<"itemType", ItemType.credstick>
  & TypedAs<"credstickType", CredstickType>
  & EntityWithFieldsForCredstick

export function isCredstickData(item: ItemData): item is CredstickData {
  return item.itemType === ItemType.credstick
}
