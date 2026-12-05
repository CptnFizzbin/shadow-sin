import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingDevice {
  itemType?: string
  deviceType?: string
  notes?: string
  model?: unknown
  operatingSystem?: unknown
  customDeviceType?: unknown
  deviceModel?: unknown
  deviceOS?: unknown
  dataProcessing?: unknown
  programSlots?: unknown
}

const isFilledString = (value: unknown): value is string => typeof value === "string" && value.trim() !== ""

/** Keeps a value the Device's new shape has no field for, by adding it to the Device's notes. */
const keepInNotes = (device: MigratingDevice, label: string, value: unknown) => {
  if (!isFilledString(value)) return
  const line = `${label}: ${value}`
  device.notes = isFilledString(device.notes) ? `${device.notes}\n${line}` : line
}

const migrateCommlink = (commlink: MigratingDevice) => {
  if ("deviceModel" in commlink) {
    commlink.model ??= commlink.deviceModel
    delete commlink.deviceModel
  }
  if ("deviceOS" in commlink) {
    commlink.operatingSystem ??= commlink.deviceOS
    delete commlink.deviceOS
  }
  if ("customDeviceType" in commlink) {
    keepInNotes(commlink, "Device type", commlink.customDeviceType)
    delete commlink.customDeviceType
  }
}

const migrateOtherDevice = (device: MigratingDevice) => {
  if ("deviceModel" in device) {
    keepInNotes(device, "Model", device.deviceModel)
    delete device.deviceModel
  }
  if ("deviceOS" in device) {
    keepInNotes(device, "Operating system", device.deviceOS)
    delete device.deviceOS
  }
}

/**
 * Split Commlinks from other Devices: a Commlink's `deviceModel` and `deviceOS` become `model` and
 * `operatingSystem`, and the field that only the other shape has moves into the Device's notes. The derived
 * `dataProcessing` and `programSlots` are dropped.
 */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingDevice> } }> = {
  timestamp: "2026-12-05T13:25:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (item.itemType !== "device") continue

        if (item.deviceType === "commlink") migrateCommlink(item)
        else migrateOtherDevice(item)

        delete item.dataProcessing
        delete item.programSlots
      }
    })
  },
}

export default migration
