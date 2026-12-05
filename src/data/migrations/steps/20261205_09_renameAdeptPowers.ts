import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

/**
 * Rename the Runner's `powers` to `adeptPowers`, so a Runner's Adept Powers can't be mistaken for a
 * Spirit's Critter Powers.
 */
const migration: CharacterMigration<{ powers?: unknown[], adeptPowers?: unknown[] }> = {
  timestamp: "2026-12-05T17:37:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      if (!("powers" in draft)) return
      draft.adeptPowers = [...(draft.adeptPowers ?? []), ...(draft.powers ?? [])]
      delete draft.powers
    })
  },
}

export default migration
