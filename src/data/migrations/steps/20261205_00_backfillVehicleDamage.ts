import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingVehicle {
  itemType?: string
  damage?: Record<string, number>
}

/** Give every Vehicle that has no `damage` field an empty one. Vehicles with a `damage` value are left as-is. */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingVehicle> } }> = {
  timestamp: "2026-12-05T02:40:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (item.itemType !== "vehicle") continue
        item.damage ??= {}
      }
    })
  },
}

export default migration
