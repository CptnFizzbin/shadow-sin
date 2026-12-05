import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingContact {
  name?: string
  skills?: unknown[]
  contactSkills?: unknown[]
  favours?: unknown[]
}

/**
 * Rename each Contact's `skills` to `contactSkills`, and give every Contact both of its lists, empty if
 * it had none.
 */
const migration: CharacterMigration<{ contacts?: MigratingContact[] }> = {
  timestamp: "2026-12-05T17:36:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const contact of draft.contacts ?? []) {
        contact.contactSkills = [...(contact.contactSkills ?? []), ...(contact.skills ?? [])]
        delete contact.skills
        contact.favours ??= []
      }
    })
  },
}

export default migration
