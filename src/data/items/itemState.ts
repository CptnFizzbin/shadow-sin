import { z } from "zod"

import { ItemType } from "./itemType.ts"
import type { ItemDataFor } from "./itemUtils.ts"

/**
 * Where an Item is right now. Exactly one applies at a time, and the Item's type decides which it
 * can be in (see {@link itemStatesByType}). An Item with no stored state is {@link ItemState.available}.
 */
export enum ItemState {
  /** Worn or wielded — the Item's Game Effects apply. */
  equipped = "equipped",
  /** Installed in the Runner's body — the Item's Game Effects apply. */
  implanted = "implanted",
  /** Consumed and taking effect in the Runner's body — the Item's Game Effects apply. */
  active = "active",
  /** On hand, but neither Equipped nor Implanted. */
  available = "available",
  /** Left behind (e.g. at the safehouse), not carried. */
  stashed = "stashed",
}

const equippable = [ItemState.equipped, ItemState.available, ItemState.stashed] as const
const implantable = [ItemState.implanted, ItemState.available, ItemState.stashed] as const
const consumable = [ItemState.active, ItemState.available, ItemState.stashed] as const
const carryOnly = [ItemState.available, ItemState.stashed] as const

/** Validates the state of an Item that can only be carried or Stashed. */
export const CarryOnlyStateSchema = z.enum(carryOnly)

/** The states of an Item that can be Equipped. */
export type EquippableState = typeof equippable[number]
/** The states of an Item that can be Implanted. */
export type ImplantableState = typeof implantable[number]
/** The states of an Item that can be consumed. */
export type ConsumableState = typeof consumable[number]
/** The states of an Item that can only be carried or Stashed. */
export type CarryOnlyState = typeof carryOnly[number]

// An `ItemType` with no Item type of its own (`ItemType.firearm`) may be in any state.
type StatesAllowedBy<T extends ItemType> = [ItemDataFor<T>] extends [never]
  ? ItemState
  : NonNullable<ItemDataFor<T>["state"]>

// Keeps each list from holding a state that its type's `state` field doesn't allow.
const statesByType = {
  [ItemType.weapon]: equippable,
  [ItemType.firearm]: equippable,
  [ItemType.armor]: equippable,
  [ItemType.device]: equippable,
  [ItemType.other]: equippable,
  [ItemType.implant]: implantable,
  [ItemType.consumable]: consumable,
  [ItemType.magical]: equippable,
  [ItemType.program]: carryOnly,
  [ItemType.software]: carryOnly,
  [ItemType.vehicle]: carryOnly,
  [ItemType.credstick]: carryOnly,
  [ItemType.sin]: carryOnly,
  [ItemType.license]: carryOnly,
  [ItemType.firearmAccessory]: carryOnly,
} satisfies { [T in ItemType]: readonly StatesAllowedBy<T>[] }

/** The states each `ItemType` can be in, most active first. */
export const itemStatesByType: Record<ItemType, readonly ItemState[]> = statesByType
