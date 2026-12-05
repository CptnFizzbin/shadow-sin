import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { ItemData } from "./itemData.ts"
import type { ConsumableState } from "./itemState.ts"
import { ItemType } from "./itemType.ts"

/** The kinds of Consumable gear. */
export enum ConsumableType {
  drug = "drug",
}

export const ConsumableTypeLabel: Record<ConsumableType, string> = {
  [ConsumableType.drug]: "Drug",
}

/**
 * Gear that is used up: each Consume spends one unit of `quantity` and makes the Item Active, so
 * its Game Effects apply until the Player ends them.
 */
export type ConsumableData =
  & ItemTraits<ConsumableState>
  & TypedAs<"itemType", ItemType.consumable>
  & TypedAs<"consumableType", ConsumableType>

/** The fields only a Drug has. */
type EntityWithFieldsForDrug = {
  /** How long the drug's effects last once taken, e.g. "10 × 1D6 minutes". */
  duration?: string
  /** What happens when the drug wears off. */
  crash?: string
  /**
   * What the drug does while it's in effect, as written in the rules. Mechanical changes the app
   * applies go in the Item's Game Effects (`effects`) instead.
   */
  effectDescription?: string
}

/** A drug or compound — a Consumable whose rules are described in free text. */
export type DrugData =
  & ItemTraits<ConsumableState>
  & TypedAs<"itemType", ItemType.consumable>
  & TypedAs<"consumableType", ConsumableType.drug>
  & EntityWithFieldsForDrug

function isConsumableData(item: ItemData): item is ConsumableData {
  return item.itemType === ItemType.consumable
}

export function isDrugData(item: ItemData): item is DrugData {
  return isConsumableData(item) && item.consumableType === ConsumableType.drug
}
