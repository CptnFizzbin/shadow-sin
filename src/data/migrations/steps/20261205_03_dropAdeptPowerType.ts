import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

/**
 * Drop each Adept Power's `type: "adeptPower"`, which repeats its `kind`.
 */
const migration: CharacterMigration<{ powers?: { type?: unknown }[] }> = {
  timestamp: "2026-12-05T13:13:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const power of draft.powers ?? []) {
        delete power.type
      }
    })
  },
}

export default migration
