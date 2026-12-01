import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

type MigratingNode = {
  matrix?: Record<string, number>
  attributes?: Record<string, number>
}

/**
 * Rename each Known Node's `matrix` stats to `attributes`, freeing `matrix` for an Entity's Matrix
 * presence.
 */
const migration: CharacterMigration<{ gameState?: { matrix?: { knownNodes?: MigratingNode[] } } }> = {
  timestamp: "2026-11-30T21:50:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const node of draft.gameState?.matrix?.knownNodes ?? []) {
        if (node.matrix === undefined) continue

        node.attributes ??= node.matrix
        delete node.matrix
      }
    })
  },
}

export default migration
