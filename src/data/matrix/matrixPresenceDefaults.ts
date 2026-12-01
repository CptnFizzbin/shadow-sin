import type { EntityData } from "#data/entities/entityData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"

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

/** Item types with no Matrix presence unless their `matrix` field turns one on. */
const matrixOffByDefaultItemTypes: ReadonlySet<ItemType> = new Set([
  ItemType.magical,
  // Programs (Agents included), Licenses and SINs run on or are checked against another node;
  // they don't present one by default.
  ItemType.program,
  ItemType.license,
  ItemType.sin,
])

/**
 * Whether `entity` has no Matrix presence when its `matrix` field is left unset. Every Entity type
 * not listed here has one by default.
 *
 * @param entity - the Entity to check; an Item is checked by its `itemType` as well as its kind
 * @returns `true` when an unset `matrix` means "no node"
 */
export function isMatrixOffByDefault(entity: EntityData): boolean {
  if (matrixOffByDefaultKinds.has(entity.kind)) return true
  return entity.kind === EntityKind.item && matrixOffByDefaultItemTypes.has((entity as ItemData).itemType)
}
