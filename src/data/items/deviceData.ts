import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { EquippableState } from "./itemState.ts"
import type { ItemType } from "./itemType.ts"

/** The fields only a Commlink has. */
type EntityWithFieldsForCommlink = {
  /** The brand and model name, shown in place of "Commlink". */
  model?: string
  operatingSystem?: string
}

/** The fields only a Device other than a Commlink has. */
type EntityWithFieldsForDevice = {
  /** What kind of Device this is, shown in place of "Device". */
  customDeviceType?: string
}

export type CommlinkData =
  & ItemTraits<EquippableState>
  & TypedAs<"itemType", ItemType.device>
  & TypedAs<"deviceType", "commlink">
  & EntityWithFieldsForCommlink

/** A Device that isn't a Commlink. */
export type DeviceData =
  & ItemTraits<EquippableState>
  & TypedAs<"itemType", ItemType.device>
  & Partial<TypedAs<"deviceType", "other">>
  & EntityWithFieldsForDevice

/** Any Device Item, Commlink or not. */
export type AnyDeviceData = CommlinkData | DeviceData

/**
 * Returns the label a Device is shown under.
 *
 * @param device - the Device to label
 * @returns a Commlink's model, or "Commlink" when it is blank or unset; any other Device's custom device type,
 *   or "Device" when it is blank or unset
 */
export function deviceTypeLabel(device: AnyDeviceData): string {
  return device.deviceType === "commlink"
    ? (device.model || "Commlink")
    : (device.customDeviceType || "Device")
}
