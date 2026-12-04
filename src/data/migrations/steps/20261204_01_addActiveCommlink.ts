import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingItem {
  itemType?: unknown
  deviceType?: unknown
  state?: unknown
  matrix?: unknown
  items?: { parentId?: unknown }
}

interface MigratingRunner {
  biology?: { metatype?: unknown }
  gameState?: { matrix?: { activeCommlinkId?: string } }
  _data_?: { items?: Record<string, MigratingItem> }
}

const isCarriedCommlink = (item: MigratingItem): boolean =>
  item.itemType === "device"
  && item.deviceType === "commlink"
  && item.state !== "stashed"
  && item.matrix !== false
  && item.matrix !== "inherit"
  && (item.items?.parentId ?? null) === null

/**
 * Introduces the Active Commlink slot (`gameState.matrix.activeCommlinkId`). A Runner other than an
 * AI who carries a top-level Commlink gets the first one in the slot, so their Matrix attributes
 * aren't left at 0; everyone else starts with the slot empty.
 */
const migration: CharacterMigration<MigratingRunner> = {
  timestamp: "2026-12-04T12:55:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      const matrix = draft.gameState?.matrix
      if (!matrix || matrix.activeCommlinkId !== undefined) return
      if (draft.biology?.metatype === "AI") return

      const commlinkId = Object.entries(draft._data_?.items ?? {}).find(([, item]) => isCarriedCommlink(item))?.[0]
      if (commlinkId !== undefined) matrix.activeCommlinkId = commlinkId
    })
  },
}

export default migration
