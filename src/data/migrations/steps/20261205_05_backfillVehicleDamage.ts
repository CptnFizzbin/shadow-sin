import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingVehicle {
  itemType?: string
  damage?: { physical?: unknown }
}

/** Give every Vehicle a Physical damage track, starting undamaged, so `damage` can be required on the type. */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingVehicle> } }> = {
  timestamp: "2026-12-05T13:21:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (item.itemType !== "vehicle") continue

        item.damage ??= {}
        if (typeof item.damage.physical !== "number") item.damage.physical = 0
      }
    })
  },
}

export default migration
