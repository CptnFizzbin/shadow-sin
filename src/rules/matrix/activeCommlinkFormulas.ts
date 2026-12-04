import type { UUID } from "#common/uuid/uuidUtils.ts"
import { MetatypeType } from "#data/biology/metatypeData.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import type { MatrixNodeData } from "#data/matrix/matrixNodeData.ts"
import { isItemOnHand } from "#rules/items/itemStateRules.ts"

import { MatrixNodeFormulas } from "./matrixNodeFormulas.ts"

/**
 * Whether `item` can fill the Runner's Active Commlink slot: an On Hand Device with a Matrix node of
 * its own.
 *
 * @param item - the Item to check
 * @param items - the Runner's Items, for resolving the node `item` presents
 * @returns `true` when `item` can be the Active Commlink
 */
const canBeActiveCommlink = (item: ItemData, items: ItemCatalog): boolean => {
  if (item.itemType !== ItemType.device || !isItemOnHand(item)) return false
  const node = MatrixNodeFormulas.resolveNode(item, MatrixNodeFormulas.getParentInCatalog(items))
  return node?.id === MatrixNodeFormulas.getNodeId(item)
}

export const ActiveCommlinkFormulas = {
  /**
   * Whether a Runner of `metatype` has an Active Commlink slot. Every Runner does except an AI,
   * whose Matrix attributes come from itself and its Active Node instead.
   *
   * @param metatype - the Runner's metatype
   * @returns `true` when the Runner has the slot
   */
  hasActiveCommlinkSlot: (metatype: MetatypeType): boolean => metatype !== MetatypeType.AI,

  canBeActiveCommlink,

  /**
   * The Items that can fill the Runner's Active Commlink slot — see {@link canBeActiveCommlink}.
   *
   * @param items - the Runner's Items
   * @returns the eligible Items, in the order of `items`
   */
  getCandidates: (items: ItemCatalog): ItemData[] =>
    Object.values(items).filter((item) => canBeActiveCommlink(item, items)),

  /**
   * The Matrix node of the Item in the Active Commlink slot.
   *
   * @param items - the Runner's Items
   * @param activeCommlinkId - the id stored in the slot, if any
   * @returns the node, or `null` when the slot is empty, its Item no longer exists, or its Item can't
   *   currently be the Active Commlink (e.g. it's Stashed)
   */
  resolveNode: (items: ItemCatalog, activeCommlinkId: UUID | undefined): MatrixNodeData | null => {
    const item = activeCommlinkId === undefined ? undefined : items[activeCommlinkId]
    if (item === undefined || !canBeActiveCommlink(item, items)) return null
    return MatrixNodeFormulas.resolveNode(item, MatrixNodeFormulas.getParentInCatalog(items))
  },
}
