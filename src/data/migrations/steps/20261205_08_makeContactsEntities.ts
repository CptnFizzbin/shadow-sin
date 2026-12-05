import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingContact {
  name?: string
  kind?: string
  id?: string
}

/**
 * Make each Contact an Entity: give it `kind: "contact"`, and an id if it has none.
 */
const migration: CharacterMigration<{ contacts?: MigratingContact[] }> = {
  timestamp: "2026-12-05T17:35:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const contact of draft.contacts ?? []) {
        contact.kind ??= "contact"
        contact.id ??= crypto.randomUUID()
      }
    })
  },
}

export default migration
