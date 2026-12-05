import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { ItemState } from "./itemState.ts"
import type { ItemType } from "./itemType.ts"

/** Any Item — gear, weapons, armor, etc. — before it is narrowed by its `itemType`. */
export type ItemData = ItemTraits<ItemState> & TypedAs<"itemType", ItemType>

/**
 * Utility to create a gear item with unique IDs and optional attached items (e.g. accessories).
 */
export function createItem<TItem extends ItemData>(
  data: Omit<TItem, "id" | "items" | "kind">,
): ItemData[]
export function createItem<TItem extends ItemData>(
  data: Omit<TItem, "id" | "items" | "kind">,
  attached: (ItemData | ItemData[])[],
): ItemData[]
export function createItem<TItem extends ItemData>(
  data: Omit<TItem, "id" | "items" | "kind">,
  attached: (ItemData | ItemData[])[] = [],
): ItemData[] {
  const id = crypto.randomUUID()
  const childIds = attached.flat().map((item) => item.id)

  return [
    { ...data, id, kind: EntityKind.item, items: { parentId: null, childIds } },
    ...attached.flat().map((item) => ({ ...item, items: { ...item.items, parentId: id } })),
  ]
}

/**
 * Utility to convert an array of items into a Record keyed by their ID.
 */
export function createItemMap(...items: (ItemData | ItemData[])[]): Record<string, ItemData> {
  return Object.fromEntries(items.flat().map((item) => [item.id, item]))
}
