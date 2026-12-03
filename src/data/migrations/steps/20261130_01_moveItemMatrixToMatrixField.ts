import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

const legacyMatrixAttributeKeys = ["response", "system", "firewall", "signal"] as const

// Item types with no Matrix node of their own unless their `matrix` field turns one on, as of
// this migration.
const matrixOffByDefaultItemTypes: ReadonlySet<string> = new Set([
  "magical",
  "program",
  "license",
  "sin",
  "armor",
  "software",
  "consumable",
  "firearmAccessory",
])

interface MigratingItemMatrix {
  rating?: number
  attributes?: Partial<Record<typeof legacyMatrixAttributeKeys[number], number>>
  wireless?: boolean | "removed"
}

interface MigratingItem {
  itemType?: string
  items?: { parentId?: string | null }
  matrixDisabled?: boolean
  matrix?: boolean | "inherit" | MigratingItemMatrix
  wireless?: { enabled?: boolean, removed?: boolean }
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

/** Moves `matrixDisabled` and a Device's own stats into the Item's `matrix` field. */
function moveMatrixFlags(item: MigratingItem): void {
  const isAttached = (item.items?.parentId ?? null) !== null
  const matrixDisabled = item.matrixDisabled
  delete item.matrixDisabled
  const deviceStats = item.itemType === "device" ? takeDeviceStats(item) : undefined

  // An attachment inherits its nearest ancestor's node (or has none) by default, so its own stats and
  // `matrixDisabled` are dropped.
  if (isAttached) return
  if (matrixDisabled === true) {
    item.matrix = false
  } else if (deviceStats) {
    item.matrix = deviceStats
  } else if (matrixDisabled === false && matrixOffByDefaultItemTypes.has(item.itemType ?? "")) {
    item.matrix = true
  }
}

/** Moves the Item's `wireless` switch into its `matrix` field, wherever the Item has a node of its own to put it on. */
function moveWirelessIntoMatrix(item: MigratingItem): void {
  const { wireless } = item
  if (wireless === undefined) return
  delete item.wireless

  const antenna = wireless.removed ? "removed" : (wireless.enabled ?? false)
  const isAttached = (item.items?.parentId ?? null) !== null
  const { matrix } = item

  if (typeof matrix === "object") {
    matrix.wireless = antenna
  } else if (matrix === true) {
    item.matrix = { wireless: antenna }
  } else if (matrix === undefined && !isAttached && !matrixOffByDefaultItemTypes.has(item.itemType ?? "")) {
    item.matrix = { wireless: antenna }
  }
  // Otherwise the Item has no node of its own (`false`, `"inherit"`, an attachment inheriting by
  // default, or a type that has none by default), so there's no antenna to keep.
}

/**
 * Replace each Item's `matrixDisabled` flag, a Device's own `deviceRating`, `response`, `system`,
 * `firewall` and `signal`, and an Item's `wireless` switch with the Item's `matrix` field:
 * - an attachment's flag and Device stats are dropped, so it inherits its nearest ancestor's node
 *   when its type has one by default and has none otherwise;
 * - `matrixDisabled: true` becomes `matrix: false`;
 * - a Device's stats become `matrix.rating` and `matrix.attributes`, leaving out 0s;
 * - `matrixDisabled: false` on an Item whose type has no node of its own by default becomes
 *   `matrix: true`;
 * - `wireless.removed` becomes `matrix.wireless: "removed"`, else `wireless.enabled` becomes
 *   `matrix.wireless`, on an Item with a node of its own; it is dropped on any other Item.
 */
const migration: CharacterMigration<{ _data_?: { items?: Record<string, MigratingItem> } }> = {
  timestamp: "2026-11-30T22:05:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      for (const item of Object.values(draft._data_?.items ?? {})) {
        if (!("matrix" in item)) moveMatrixFlags(item)
        moveWirelessIntoMatrix(item)
      }
    })
  },
}

export default migration
