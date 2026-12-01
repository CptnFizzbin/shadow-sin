import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { ItemData } from "#data/items/itemData.ts"
import type { MatrixNodeData } from "#data/matrix/matrixNodeData.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"

/** The stats making up an Item's Matrix node, in display order. */
export const itemMatrixStatKeys = ["rating", "response", "system", "firewall", "signal"] as const

export type ItemMatrixStatKey = typeof itemMatrixStatKeys[number]

/** The Rating a node shows when neither it nor its Item sets one. */
const defaultItemMatrixRating = 1

/** An Item's Matrix node: its Rating and Matrix attributes. */
export interface ItemMatrixStats {
  values: Record<ItemMatrixStatKey, number>
  /** The stats the Item doesn't set itself, which show a fallback value instead. */
  defaulted: ItemMatrixStatKey[]
  /** `false` while the node's wireless antenna is switched off or removed. */
  online: boolean
}

/**
 * The Matrix stats of the node `item` presents itself, or `undefined` when it presents none of its
 * own: `node` is `null`, or is an ancestor's node that `item` inherits.
 *
 * @param item - the Item whose stats to show
 * @param node - `item`'s resolved node (see {@link MatrixNodeFormulas.resolveNode})
 * @returns the stats, marking each one `item` doesn't set itself as defaulted
 */
export function getItemMatrixStats(item: ItemData, node: MatrixNodeData | null): ItemMatrixStats | undefined {
  if (node === null || node.id !== MatrixNodeFormulas.getNodeId(item)) return undefined

  const ownAttributes = typeof item.matrix === "object" ? item.matrix.attributes : undefined
  const values: Record<ItemMatrixStatKey, number> = {
    rating: node.rating ?? defaultItemMatrixRating,
    response: MatrixNodeFormulas.getAttribute(node, AttributeKey.response),
    system: MatrixNodeFormulas.getAttribute(node, AttributeKey.system),
    firewall: MatrixNodeFormulas.getAttribute(node, AttributeKey.firewall),
    signal: MatrixNodeFormulas.getAttribute(node, AttributeKey.signal),
  }
  const defaulted = itemMatrixStatKeys.filter((key) => key === "rating"
    ? node.rating === undefined
    : ownAttributes?.[AttributeKey[key]] === undefined)

  return { values, defaulted, online: MatrixNodeFormulas.isReachable(node) }
}
