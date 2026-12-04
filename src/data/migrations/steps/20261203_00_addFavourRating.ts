import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingFavour {
  description: string
  direction: string
  rating?: number
}

interface MigratingContact {
  favours?: MigratingFavour[]
}

/** Give every contact's favours a `rating`, starting unrated favours at 1. */
const migration: CharacterMigration<{ contacts?: MigratingContact[] }> = {
  timestamp: "2026-12-03T22:41:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const contact of draft.contacts ?? []) {
        for (const favour of contact.favours ?? []) {
          favour.rating ??= 1
        }
      }
    })
  },
}

export default migration
