import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

const legacyMatrixAttributeKeys = ["response", "system", "firewall", "signal"] as const

interface MigratingItemMatrix {
  rating?: number
  attributes?: Partial<Record<typeof legacyMatrixAttributeKeys[number], number>>
  inherit?: boolean
}

interface MigratingItem {
  itemType?: string
  items?: { parentId?: string | null }
  matrixDisabled?: boolean
  matrix?: false | MigratingItemMatrix
  deviceRating?: number
  response?: number
  system?: number
  firewall?: number
  signal?: number
}

// The device form saved an untouched stat as 0, which no Matrix stat can be, so 0 means "unset".
const isSetStat = (value: unknown): value is number => typeof value === "number" && value > 0

/** Moves a Device's own Matrix stats off the Item, returning them as the parts of its node they set. */
function takeDeviceStats(item: MigratingItem): MigratingItemMatrix | undefined {
  const stats: MigratingItemMatrix = {}

  if (isSetStat(item.deviceRating)) stats.rating = item.deviceRating
  delete item.deviceRating

  for (const key of legacyMatrixAttributeKeys) {
    const value = item[key]
    if (isSetStat(value)) stats.attributes = { ...stats.attributes, [key]: value }
    delete item[key]
  }

  return stats.rating === undefined && stats.attributes === undefined ? undefined : stats
}

/**
 * Replace each Item's `matrixDisabled` flag and a Device's own `deviceRating`, `response`,
 * `system`, `firewall` and `signal` with the Item's `matrix` field:
 * - an attachment's flag is dropped, so it inherits its nearest ancestor's node when its type
 *   has one by default and has none otherwise; any Device stats it had are kept under `matrix`
 *   with `inherit: true`;
 * - `matrixDisabled: true` becomes `matrix: false`;
 * - a Device's stats become `matrix.rating` and `matrix.attributes`, leaving out 0s;
 * - `matrixDisabled: false` on Magical gear, which has no node by default, becomes `matrix: {}`.
 */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingItem> } }> = {
  timestamp: "2026-11-30T22:05:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if ("matrix" in item) continue

        const isAttached = (item.items?.parentId ?? null) !== null
        const matrixDisabled = item.matrixDisabled
        delete item.matrixDisabled
        const deviceStats = item.itemType === "device" ? takeDeviceStats(item) : undefined

        if (isAttached) {
          if (deviceStats) item.matrix = { ...deviceStats, inherit: true }
        } else if (matrixDisabled === true) {
          item.matrix = false
        } else if (deviceStats) {
          item.matrix = deviceStats
        } else if (matrixDisabled === false && item.itemType === "magical") {
          item.matrix = {}
        }
      }
    })
  },
}

export default migration
