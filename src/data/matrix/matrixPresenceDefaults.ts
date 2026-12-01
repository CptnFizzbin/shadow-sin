import type { EntityData } from "#data/entities/entityData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"

import type { EntityMatrixPresence } from "./matrixNodeData.ts"

/** Entity kinds with no Matrix presence unless their `matrix` field turns one on. */
const matrixOffByDefaultKinds: ReadonlySet<EntityKind> = new Set([
  EntityKind.runner,
  EntityKind.spirit,
  EntityKind.sprite,
  EntityKind.quality,
  EntityKind.spell,
  EntityKind.complexForm,
  EntityKind.adeptPower,
])

/** The Matrix presence an Item of each type has while its own `matrix` field is unset. */
const itemTypeMatrixDefaults: Record<ItemType, EntityMatrixPresence> = {
  [ItemType.armor]: false,
  [ItemType.implant]: true,
  [ItemType.firearm]: true,
  [ItemType.software]: false,
  [ItemType.vehicle]: true,
  [ItemType.weapon]: true,
  [ItemType.device]: true,
  // Programs (Agents included), Licenses and SINs run on or are checked against another node;
  // they don't present one by default.
  [ItemType.license]: false,
  [ItemType.sin]: false,
  [ItemType.program]: false,
  [ItemType.firearmAccessory]: "inherit",
  [ItemType.credstick]: { wireless: false, attributes: { system: 1, firewall: 6 } },
  [ItemType.consumable]: false,
  [ItemType.magical]: false,
  [ItemType.other]: true,
}

/**
 * The Matrix presence `entity` has while its `matrix` field is unset.
 *
 * @param entity - the Entity to check; an Item is checked by its `itemType` as well as its kind
 * @returns `false` for no node, `"inherit"` to share an ancestor's node, or the node the type
 *   presents (`true`, or the parts of it the type sets)
 */
export function getDefaultMatrixPresence(entity: EntityData): EntityMatrixPresence {
  if (matrixOffByDefaultKinds.has(entity.kind)) return false
  if (entity.kind !== EntityKind.item) return true
  return itemTypeMatrixDefaults[(entity as ItemData).itemType] ?? true
}

/**
 * Whether `entity` has no node of its own when its `matrix` field is left unset: its type
 * defaults to no node, or to sharing an ancestor's.
 *
 * @param entity - the Entity to check
 * @returns `true` when an unset `matrix` gives `entity` no node of its own
 */
export function isMatrixOffByDefault(entity: EntityData): boolean {
  const presence = getDefaultMatrixPresence(entity)
  return presence === false || presence === "inherit"
}
