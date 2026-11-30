import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import type { MatrixNodeData } from "#data/matrix/matrixNodeData.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"
import type { Selector } from "#state/reselect/selectorUtils.ts"
import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { SelectorOptions } from "#state/runner/selectorOptions.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

export namespace MatrixSelectors {
  export const selectKnownNodes = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.gameState.matrix.knownNodes,
  )

  export const selectActiveNodeId = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.gameState.matrix.activeNodeId,
  )

  export const selectActiveNode: Selector<{ runner: RunnerData }, KnownNode | undefined> = createMemoizedSelector(
    selectKnownNodes,
    selectActiveNodeId,
    (knownNodes, activeNodeId) => knownNodes.find((node) => node.id === activeNodeId),
  )

  export const selectActivePrograms = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.gameState.matrix.activePrograms,
  )

  /**
   * The Matrix node the Item at `itemId` presents, or `null` when it has none — see
   * `MatrixNodeFormulas.resolveNode`.
   */
  export const selectItemNode: Selector<{ items: ItemCatalog }, MatrixNodeData | null, { itemId: UUID }> =
    createMemoizedSelector(
      ViewerStateSelectors.selectItems,
      SelectorOptions.itemId,
      (items, itemId) => {
        const item = items[itemId]
        if (item === undefined) return null
        return MatrixNodeFormulas.resolveNode(item, MatrixNodeFormulas.getParentInCatalog(items))
      },
    )

  /** Every node the Runner's Items present, each listed once — see `MatrixNodeFormulas.resolveItemNodes`. */
  export const selectItemNodes: Selector<{ items: ItemCatalog }, MatrixNodeData[]> = createMemoizedSelector(
    ViewerStateSelectors.selectItems,
    (items) => MatrixNodeFormulas.resolveItemNodes(items),
  )

  /** Every node a Program can run on: the Known Nodes, then the nodes the Runner's own Items present. */
  export const selectAllNodes: Selector<{ runner: RunnerData, items: ItemCatalog }, MatrixNodeData[]> =
    createMemoizedSelector(
      selectKnownNodes,
      selectItemNodes,
      (knownNodes, itemNodes) => [...knownNodes, ...itemNodes],
    )

  /** The node with id `nodeId` among {@link selectAllNodes}, or `undefined` when there's none. */
  export const selectNodeById: Selector<
    { runner: RunnerData, items: ItemCatalog },
    MatrixNodeData | undefined,
    { nodeId: string }
  > = createMemoizedSelector(
    selectAllNodes,
    SelectorOptions.nodeId,
    (nodes, nodeId) => nodes.find((node) => node.id === nodeId),
  )
}
