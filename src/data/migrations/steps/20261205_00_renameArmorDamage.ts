import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingArmor {
  itemType?: string
  damage?: unknown
  armorDamage?: unknown
}

/**
 * Rename each Armor's degradation from `damage` to `armorDamage`, so `damage` names only an Entity's damage track.
 */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingArmor> } }> = {
  timestamp: "2026-12-05T13:10:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (item.itemType !== "armor" || !("damage" in item)) continue

        item.armorDamage ??= item.damage
        delete item.damage
      }
    })
  },
}

export default migration
