import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

const vehicleStatKeys = ["handling", "armor", "body", "pilot", "sensor"] as const

interface MigratingVehicle {
  itemType?: string
  attributes?: Record<string, number>
  handling?: number
  armor?: number
  body?: number
  pilot?: number
  sensor?: number
}

/**
 * Move each Vehicle's `handling`, `armor`, `body`, `pilot` and `sensor` into its `attributes` bag
 * (`sensor` becomes `sensors`). `accel` and `speed` stay where they are, and stats a Vehicle never
 * had are not invented.
 */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingVehicle> } }> = {
  timestamp: "2026-12-04T13:00:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (item.itemType !== "vehicle") continue

        const attributes = item.attributes ?? {}
        for (const key of vehicleStatKeys) {
          const value = item[key]
          delete item[key]
          if (typeof value !== "number") continue
          attributes[key === "sensor" ? "sensors" : key] ??= value
        }
        item.attributes = attributes
      }
    })
  },
}

export default migration
