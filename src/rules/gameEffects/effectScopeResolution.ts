import { toArray } from "#common/array/arrayUtils.ts"
import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { EffectScope } from "#data/gameEffects/effectScope.ts"
import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"

/** What a GameEffect can land on: one Item, identified by id, or the Runner itself. */
export type EffectTarget = UUID | "runner"

/** A GameEffect tagged with the id of the Quality, Item, Spell, Complex Form, or Power that grants it. */
export type TaggedGameEffect = GameEffectData & { sourceId: string }

function collectDescendantIds(items: ItemCatalog, startId: string, visited: Set<string> = new Set()): Set<string> {
  for (const childId of items[startId]?.items.childIds ?? []) {
    if (visited.has(childId)) continue
    visited.add(childId)
    collectDescendantIds(items, childId, visited)
  }
  return visited
}

/** The ids above `startId`, nearest parent first. */
function collectAncestorIds(items: ItemCatalog, startId: string): string[] {
  const ancestorIds: string[] = []
  let parentId = items[startId]?.items.parentId
  while (parentId && items[parentId] && !ancestorIds.includes(parentId)) {
    ancestorIds.push(parentId)
    parentId = items[parentId].items.parentId
  }
  return ancestorIds
}

function resolvePositionIds(items: ItemCatalog, sourceId: string, relativeTo: NonNullable<EffectScope["relativeTo"]>) {
  const ancestorIds = collectAncestorIds(items, sourceId)
  switch (relativeTo) {
    case "self": return [sourceId]
    case "root": return [ancestorIds.at(-1) ?? sourceId]
    case "parent": return ancestorIds.slice(0, 1)
    case "children": return items[sourceId]?.items.childIds ?? []
    case "siblings": {
      const parentId = items[sourceId]?.items.parentId
      const siblingIds = parentId ? items[parentId]?.items.childIds ?? [] : []
      return siblingIds.filter((siblingId) => siblingId !== sourceId)
    }
    // The Runner is the parent of every top-level Item, so only top-level Items start a descent.
    case "runner": return Object.keys(items).filter((itemId) => !items[itemId].items.parentId)
  }
}

function resolveItemIds(items: ItemCatalog, sourceId: string, scope: EffectScope): Set<string> {
  const relativeTo = scope.relativeTo ?? "self"
  const reachedIds = new Set(resolvePositionIds(items, sourceId, relativeTo))

  // The Runner sits above the top-level Items it starts from, so only a descent reaches any Item.
  if (relativeTo === "runner" && scope.relation !== "descendants") reachedIds.clear()

  for (const positionId of [...reachedIds]) {
    if (scope.relation === "ancestors") collectAncestorIds(items, positionId).forEach((id) => reachedIds.add(id))
    if (scope.relation === "descendants") collectDescendantIds(items, positionId).forEach((id) => reachedIds.add(id))
  }
  return reachedIds
}

/**
 * Whether a GameEffect granted by `sourceId` lands on `target`.
 *
 * With no `scope`, an effect reaches only its granting Item. A source that isn't an Item in
 * `items` (a Quality, Spell, Complex Form, or Power) always has its `relativeTo` treated as
 * `"runner"`; its `relation` and `itemType` still apply. The Runner is reached by
 * `relativeTo: "runner"` and never by an effect narrowed with `itemType`.
 *
 * @param items - every Item the Runner owns, keyed by id
 * @param sourceId - id of the Quality, Item, Spell, Complex Form, or Power granting the effect
 * @param scope - the effect's own Scope, if it has one
 * @param target - an Item id, or `"runner"`
 * @returns whether the effect applies to `target`
 */
export function effectScopeReaches(
  items: ItemCatalog,
  sourceId: string,
  scope: EffectScope | undefined,
  target: EffectTarget,
): boolean {
  const isItemSource = sourceId in items
  const effectiveScope: EffectScope = isItemSource ? scope ?? {} : { ...scope, relativeTo: "runner" }

  if (target === "runner") {
    return effectiveScope.relativeTo === "runner" && effectiveScope.itemType === undefined
  }

  const targetItem = items[target]
  if (!targetItem) return false

  const matchesItemType = effectiveScope.itemType === undefined
    || toArray<string>(effectiveScope.itemType).includes(targetItem.itemType)
  return matchesItemType && resolveItemIds(items, sourceId, effectiveScope).has(target)
}

/**
 * Keeps the effects whose Scope reaches `target`.
 *
 * @param items - every Item the Runner owns, keyed by id
 * @param effects - effects tagged with the id of the source granting each
 * @param target - an Item id, or `"runner"`
 * @returns the effects that apply to `target`, in their original order
 */
export function filterEffectsAppliedTo<TEffect extends TaggedGameEffect>(
  items: ItemCatalog,
  effects: TEffect[],
  target: EffectTarget,
): TEffect[] {
  return effects.filter((effect) => effectScopeReaches(items, effect.sourceId, effect.scope, target))
}
