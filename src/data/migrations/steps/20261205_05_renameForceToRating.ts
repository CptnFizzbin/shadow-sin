import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingForceEntity {
  itemType?: string
  magicalType?: string
  force?: unknown
  rating?: unknown
}

interface MigratingCharacter {
  spirits?: MigratingForceEntity[]
  sprites?: MigratingForceEntity[]
  _data_?: { items?: Record<string, MigratingForceEntity> }
}

const renameForce = (entity: MigratingForceEntity) => {
  if (!("force" in entity)) return

  entity.rating ??= entity.force
  delete entity.force
}

/**
 * Store each Spirit's, Sprite's and Focus's Force as its `rating`, so Force is the Entity's Rating rather than a
 * second one.
 */
const migration: CharacterMigration<MigratingCharacter> = {
  timestamp: "2026-12-05T13:20:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const spirit of draft.spirits ?? []) renameForce(spirit)
      for (const sprite of draft.sprites ?? []) renameForce(sprite)
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (item.itemType === "magical" && item.magicalType === "focus") renameForce(item)
      }
    })
  },
}

export default migration
