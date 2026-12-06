import { produce } from "immer"

import { createCritterPower } from "#data/magic/critterPowerCatalog.ts"
import type { CharacterMigration } from "#data/migrations/characterMigration.ts"
import type { CritterPowerData } from "#data/powers/critterPowerData.ts"

interface MigratingSpirit {
  name?: string
  optionalPowers?: unknown[]
  powers?: unknown[]
  critterPowers?: CritterPowerData[]
}

const powerNames = (powers: unknown[] | undefined): string[] =>
  (powers ?? []).filter((power): power is string => typeof power === "string" && power.trim() !== "")

/**
 * Replace each Spirit's optional power names (`optionalPowers`, or the older `powers`) with
 * `critterPowers`: a Critter Power Entity per name, filled in from the critter-power catalogue where
 * the name matches an entry. A name the catalogue doesn't know is kept as a Critter Power with just
 * that name. Critter Powers the Spirit already has are kept, and a name one of them already has isn't
 * added twice.
 */
const migration: CharacterMigration<{ spirits?: MigratingSpirit[] }> = {
  timestamp: "2026-12-05T17:38:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const spirit of draft.spirits ?? []) {
        const critterPowers = spirit.critterPowers ?? []
        for (const name of [...powerNames(spirit.optionalPowers), ...powerNames(spirit.powers)]) {
          if (!critterPowers.some((power) => power.name === name)) critterPowers.push(createCritterPower(name))
        }
        spirit.critterPowers = critterPowers
        delete spirit.optionalPowers
        delete spirit.powers
      }
    })
  },
}

export default migration
