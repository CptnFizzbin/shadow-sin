import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingQuality {
  type?: unknown
  polarity?: unknown
}

interface MigratingCharacter {
  qualities?: MigratingQuality[]
  karma?: { log?: { improvement?: { quality?: MigratingQuality } }[] }
}

const renameQualityType = (quality: MigratingQuality) => {
  if (!("type" in quality)) return
  quality.polarity ??= quality.type
  delete quality.type
}

/**
 * Rename each Quality's `type` (positive or negative) to `polarity`, on the Runner's Qualities and on the Qualities
 * recorded in its karma log.
 */
const migration: CharacterMigration<MigratingCharacter> = {
  timestamp: "2026-12-05T13:12:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const quality of draft.qualities ?? []) renameQualityType(quality)
      for (const entry of draft.karma?.log ?? []) {
        if (entry.improvement?.quality) renameQualityType(entry.improvement.quality)
      }
    })
  },
}

export default migration
