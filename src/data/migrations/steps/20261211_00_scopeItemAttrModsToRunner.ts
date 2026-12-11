import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingEffect {
  type?: string
  scope?: { relativeTo?: string }
  [field: string]: unknown
}

interface MigratingItem {
  effects?: MigratingEffect[]
  [field: string]: unknown
}

/**
 * Gives every Item-sourced `attrMod` GameEffect that has no Scope the Scope `{ relativeTo: "runner" }`. An omitted
 * Scope resolves to the Item itself, so without this an Item's Attribute bonuses would stop reaching the Runner. An
 * effect that already has a Scope is kept.
 */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingItem> } }> = {
  timestamp: "2026-12-11T22:20:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (!Array.isArray(item.effects)) continue
        for (const effect of item.effects) {
          if (effect.type === "attrMod") effect.scope ??= { relativeTo: "runner" }
        }
      }
    })
  },
}

export default migration
