import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingCharges {
  max?: unknown
  used?: unknown
  label?: unknown
}

interface MigratingItem {
  charges?: MigratingCharges | null
  [field: string]: unknown
}

const isWholeNumber = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value)

/**
 * Introduces an Item's optional `charges` track. Items without one need nothing, so this repairs
 * a `charges` value from a hand-edited or imported file: one without a positive whole `max` is
 * dropped, a `used` that isn't a whole number becomes 0 and is then clamped between 0 and `max`,
 * and a `label` that isn't text is dropped.
 */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingItem> } }> = {
  timestamp: "2026-12-04T02:20:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (!("charges" in item)) continue

        const charges = item.charges
        if (!charges || !isWholeNumber(charges.max) || charges.max < 1) {
          delete item.charges
          continue
        }

        const used = isWholeNumber(charges.used) ? charges.used : 0
        charges.used = Math.min(Math.max(0, used), charges.max)
        if (charges.label !== undefined && typeof charges.label !== "string") delete charges.label
      }
    })
  },
}

export default migration
