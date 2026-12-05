import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingSpell {
  type?: unknown
  damage?: unknown
  spellType?: unknown
  damageType?: unknown
}

interface MigratingCharacter {
  spells?: MigratingSpell[]
  karma?: { log?: { improvement?: { spell?: MigratingSpell } }[] }
}

const renameSpellFields = (spell: MigratingSpell) => {
  if ("type" in spell) {
    spell.spellType ??= spell.type
    delete spell.type
  }
  if ("damage" in spell) {
    spell.damageType ??= spell.damage
    delete spell.damage
  }
}

/**
 * Rename each Spell's `type` (Physical or Mana) to `spellType` and its `damage` (Physical or Stun) to `damageType`,
 * on the Runner's Spells and on the Spells recorded in its karma log.
 */
const migration: CharacterMigration<MigratingCharacter> = {
  timestamp: "2026-12-05T13:11:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const spell of draft.spells ?? []) renameSpellFields(spell)
      for (const entry of draft.karma?.log ?? []) {
        if (entry.improvement?.spell) renameSpellFields(entry.improvement.spell)
      }
    })
  },
}

export default migration
