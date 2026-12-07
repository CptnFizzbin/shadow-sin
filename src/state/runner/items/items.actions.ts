import { createAction } from "@reduxjs/toolkit"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import { NullUuid } from "#common/uuid/uuidUtils.ts"
import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import { createNuyenLedgerStamp } from "#data/finances/nuyenLedgerEntry.ts"
import type { ArmorData } from "#data/items/armorData.ts"
import type { CredstickData } from "#data/items/credstickData.ts"
import type { AnyDeviceData } from "#data/items/deviceData.ts"
import type { ImplantData } from "#data/items/implantData.ts"
import type { ItemData } from "#data/items/itemData.ts"
import type { ItemState } from "#data/items/itemState.ts"
import type { LicenseData } from "#data/items/licenseData.ts"
import type { FocusData } from "#data/items/magicalData.ts"
import type { ProgramData } from "#data/items/programData.ts"
import type { SinData } from "#data/items/sinData.ts"
import type { SoftwareData } from "#data/items/softwareData.ts"
import type { VehicleData } from "#data/items/vehicleData.ts"
import type { FirearmAccessoryData, WeaponData } from "#data/items/weaponData.ts"
import type { KarmaLedgerEntry } from "#data/karma/karmaLedgerEntry.ts"
import type { ItemBulkStateAction } from "#rules/items/itemBulkActions.ts"
import { getFocusBondingCost } from "#rules/magic/focusRules.ts"

export const addItem = createAction("gear/add", (item: Omit<ItemData, "id">) => {
  return { payload: { ...item, id: crypto.randomUUID() as UUID } }
})

export const setItem = createAction<ItemData>("gear/set")

export const patchItem = createAction<{ itemId: UUID, data: Partial<ItemData> }>("gear/patch")

export const removeItem = createAction<{ id: UUID, removeChildren?: boolean }>("gear/remove")

/**
 * Removes every Item in `ids` along with its Attachments, skipping fixed Attachments, which only
 * go when their parent does.
 */
export const removeItems = createAction<{ ids: UUID[] }>("gear/removeMany")

/**
 * Moves an Item into `state`. A state its type doesn't allow is ignored, an Attachment is capped at
 * its parent's presence, and the change cascades to its own Attachments.
 */
export const setState = createAction<{ id: UUID, state: ItemState }>("gear/setState")

/**
 * Consumes one unit of a Consumable: it becomes Active, so its Game Effects apply, and its
 * quantity drops by one. Ignored unless the Item is an Available Consumable with a unit left.
 * End the effect with `setState` back to Available.
 */
export const consumeItem = createAction<{ id: UUID }>("gear/consume")

/**
 * Applies `action` to every Item in `ids` it applies to, parents before their Attachments, silently
 * skipping the rest (e.g. Equip on an Item that can't be Equipped). Each change cascades to the
 * Item's own Attachments, the same as `setState`.
 */
export const applyBulkStateAction = createAction<{ ids: UUID[], action: ItemBulkStateAction }>("gear/applyBulkStateAction")

/**
 * Bonds a Focus to the Runner for `karmaCost` Karma, recorded on the karma ledger as `entry`. Once
 * Bonded, the Focus can be Equipped and Stashed freely. Ignored unless the Item is an unbonded
 * Focus; throws from the karma reducer when the Runner has less than `karmaCost` current Karma.
 */
export const bondFocus = createAction("gear/bondFocus", (focus: Pick<FocusData, "id" | "name" | "focusType" | "rating">) => {
  const karmaCost = getFocusBondingCost(focus)
  const entry: KarmaLedgerEntry = {
    id: crypto.randomUUID() as UUID,
    timestamp: new Date().toISOString(),
    amount: -karmaCost,
    description: `Bonded ${focus.name} (${focus.focusType} Focus, Force ${focus.rating})`,
    source: "bondFocus",
  }
  return { payload: { id: focus.id, karmaCost, entry } }
})

/**
 * Bonds a Focus to the Runner during creation, paid for in BP rather than Karma: no karma ledger
 * entry is written, and the Builder's BP total charges for every Bonded Focus. Ignored unless the
 * Item is an unbonded Focus.
 */
export const bondFocusWithBuildPoints = createAction<{ id: UUID }>("gear/bondFocusWithBuildPoints")

/**
 * Breaks a Focus's bond. An Equipped Focus becomes Available, since an unbonded Focus can't be
 * Equipped. Karma spent Bonding it is not refunded.
 */
export const unbondFocus = createAction<{ id: UUID }>("gear/unbondFocus")

/**
 * Sells an Item for `salePrice` nuyen, crediting it to the Runner's Nuyen with a Deposit entry that carries `memo`.
 * Fixed Attachments are always sold with it; other Attachments are sold too when `sellAttachments` is set, and
 * otherwise stay behind as top-level Items.
 */
export const sellItem = createAction(
  "gear/sell",
  (sale: { id: UUID, salePrice: number, sellAttachments: boolean, memo?: string }) => ({
    payload: { ...sale, stamp: createNuyenLedgerStamp() },
  }),
)

/** Sets one damage track on an item that implements `EntityWithDamage` (e.g. Agent, Vehicle) — a no-op if the item doesn't have that track. */
export const setDamage = createAction<{ itemId: UUID, track: DamageTrackKey, value: number }>("gear/setDamage")

/**
 * Sets how many of an Item's Charges are spent, kept between 0 and the Item's maximum. Spending a
 * charge and refilling are both this action with a new `used` count. Ignored for an Item without
 * Charges.
 */
export const setChargesUsed = createAction<{ itemId: UUID, used: number }>("gear/setChargesUsed")

/** Lets a caller decide whether to dispatch `addItem` or `setItem` for a save. */
export function isNewItem(item: ItemData): boolean {
  return !item.id || item.id === NullUuid
}

export const licenses = {
  create: (license: Omit<LicenseData, "id">) => {
    return addItem(license)
  },

  destroy: (licenseId: LicenseData["id"]) => {
    return removeItem({ id: licenseId })
  },

  setLicenseForItem: ({ itemId, licenseId }: { itemId: UUID, licenseId: UUID }) => {
    return patchItem({ itemId, data: { licenseId } })
  },

  clearLicenseForItem: ({ itemId }: { itemId: UUID }) => {
    return patchItem({ itemId, data: { licenseId: null } })
  },
}

function makeTypeActions<TItem extends ItemData>() {
  return {
    create: (item: Omit<TItem, "id">) => {
      return addItem(item)
    },

    destroy: (id: TItem["id"]) => {
      return removeItem({ id })
    },
  }
}

export const armor = makeTypeActions<ArmorData>()
export const implants = makeTypeActions<ImplantData>()
export const firearms = makeTypeActions<ItemData>()
export const software = makeTypeActions<SoftwareData>()
export const vehicles = makeTypeActions<VehicleData>()
export const weapons = makeTypeActions<WeaponData>()
export const devices = makeTypeActions<AnyDeviceData>()
export const firearmAccessories = makeTypeActions<FirearmAccessoryData>()
export const sins = makeTypeActions<SinData>()
export const credsticks = makeTypeActions<CredstickData>()
export const programs = makeTypeActions<ProgramData>()
export const other = makeTypeActions<ItemData>()

export const ItemActions = {
  addItem,
  setItem,
  patchItem,
  removeItem,
  removeItems,
  setState,
  applyBulkStateAction,
  consumeItem,
  setChargesUsed,
  bondFocus,
  bondFocusWithBuildPoints,
  unbondFocus,
  sellItem,
  setDamage,

  licenses,
  armor,
  implants,
  firearms,
  software,
  vehicles,
  weapons,
  devices,
  firearmAccessories,
  sins,
  credsticks,
  programs,
  other,
}
