import { toArray } from "#common/array/arrayUtils.ts"
import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { EffectScope, ScopeRelativeTo } from "#data/gameEffects/effectScope.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"

/** Where a GameEffect can land: one of the Runner's Items, by id, or the Runner itself. */
export type EffectRecipient = UUID | "runner"

/**
 * The Scope an effect has when it carries none. A `dicePoolMod` modifies a test rolled for an Item instance, so it
 * defaults to the granting Item itself; every other effect type modifies the Runner's own ratings, so it defaults to
 * the Runner.
 *
 * @param effectType - the effect's `type`
 * @returns `undefined` for an effect left to the granting Item itself (a `dicePoolMod`), otherwise a Scope relative to
 *   the Runner
 */
export function getDefaultScope(effectType: string): EffectScope | undefined {
  return effectType === GameEffectType.dicePoolMod ? undefined : { relativeTo: "runner" }
}

/** The Item's parent, when it has one in `items`. A parent missing from `items` makes the Item a root. */
function getParentId(items: ItemCatalog, itemId: UUID): UUID | undefined {
  const parentId = items[itemId]?.items.parentId
  return parentId !== null && parentId !== undefined && parentId in items ? parentId : undefined
}

function getChildIds(items: ItemCatalog, itemId: UUID): UUID[] {
  return (items[itemId]?.items.childIds ?? []).filter((childId) => childId in items)
}

/** The Item's ancestors, nearest first. */
function getAncestorIds(items: ItemCatalog, itemId: UUID): UUID[] {
  const ancestorIds: UUID[] = []
  // `visited` guards against a corrupt tree whose parent links loop back on themselves.
  const visited = new Set<UUID>([itemId])
  let parentId = getParentId(items, itemId)
  while (parentId !== undefined && !visited.has(parentId)) {
    ancestorIds.push(parentId)
    visited.add(parentId)
    parentId = getParentId(items, parentId)
  }
  return ancestorIds
}

/** The Item's descendants, depth first. */
function getDescendantIds(items: ItemCatalog, itemId: UUID, visited = new Set<UUID>([itemId])): UUID[] {
  const descendantIds: UUID[] = []
  for (const childId of getChildIds(items, itemId)) {
    // `visited` guards against a corrupt tree whose child links loop back on themselves.
    if (visited.has(childId)) continue
    visited.add(childId)
    descendantIds.push(childId, ...getDescendantIds(items, childId, visited))
  }
  return descendantIds
}

/** The Items at `relativeTo`'s position, measured from `sourceId`. */
function getRelativeItemIds(items: ItemCatalog, sourceId: UUID, relativeTo: Exclude<ScopeRelativeTo, "runner">): UUID[] {
  const parentId = getParentId(items, sourceId)
  switch (relativeTo) {
    case "self":
      return [sourceId]
    case "root":
      return [getAncestorIds(items, sourceId).at(-1) ?? sourceId]
    case "parent":
      return parentId === undefined ? [] : [parentId]
    case "children":
      return getChildIds(items, sourceId)
    case "siblings":
      // Top-level Items share only the Runner, and an effect reaches the Runner through `relativeTo: "runner"`.
      return parentId === undefined ? [] : getChildIds(items, parentId).filter((childId) => childId !== sourceId)
  }
}

/**
 * Every recipient a GameEffect reaches, worked out from its Scope and where the source granting it sits in the
 * Runner's Item tree.
 *
 * @param sourceId - the id of the Item, Quality, Spell, Complex Form, or Power granting the effect
 * @param scope - the effect's Scope. Omitted fields mean `relativeTo: "self"`, no `relation`, and every Item type
 * @param items - the Runner's Items
 * @returns the ids of the Items the effect reaches, or `["runner"]`. A source that isn't one of `items` (a Quality,
 *   Spell, Complex Form, or Power) always reaches only the Runner, whatever its Scope says.
 */
export function getScopeRecipients({ sourceId, scope, items }: {
  sourceId: string
  scope?: EffectScope
  items: ItemCatalog
}): EffectRecipient[] {
  const relativeTo = scope?.relativeTo ?? "self"
  if (!(sourceId in items) || relativeTo === "runner") return ["runner"]

  const startIds = getRelativeItemIds(items, sourceId, relativeTo)
  const reachedIds = startIds.flatMap((startId) => {
    switch (scope?.relation) {
      case "ancestors":
        return [startId, ...getAncestorIds(items, startId)]
      case "descendants":
        return [startId, ...getDescendantIds(items, startId)]
      case undefined:
        return [startId]
    }
  })

  const itemTypes = toArray(scope?.itemType)
  return [...new Set(reachedIds)]
    .filter((itemId) => itemTypes.length === 0 || itemTypes.includes(items[itemId].itemType))
}
