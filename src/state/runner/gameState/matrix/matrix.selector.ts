import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { ItemData } from "#data/items/itemData.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import type { MatrixNodeData } from "#data/matrix/matrixNodeData.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { ActiveCommlinkFormulas } from "#rules/matrix/activeCommlinkFormulas.ts"
import type { AgentHostedAttributes } from "#rules/matrix/agentFormulas.ts"
import { AgentFormulas } from "#rules/matrix/agentFormulas.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"
import type { Selector } from "#state/reselect/selectorUtils.ts"
import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { BiologySelectors } from "#state/runner/biology/biology.selector.ts"
import { SelectorOptions } from "#state/runner/selectorOptions.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

export namespace MatrixSelectors {
  export const selectKnownNodes = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.gameState.matrix.knownNodes,
  )

  /** Whether the Runner has an Active Commlink slot — see `ActiveCommlinkFormulas.hasActiveCommlinkSlot`. */
  export const selectHasActiveCommlinkSlot = createMemoizedSelector(
    BiologySelectors.selectMetatype,
    ActiveCommlinkFormulas.hasActiveCommlinkSlot,
  )

  export const selectActiveCommlinkId = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.gameState.matrix.activeCommlinkId,
  )

  /**
   * The node of the Item in the Runner's Active Commlink slot, or `null` when there's none — see
   * `ActiveCommlinkFormulas.resolveNode`.
   */
  export const selectActiveCommlinkNode: Selector<{ runner: RunnerData, items: ItemCatalog }, MatrixNodeData | null> =
    createMemoizedSelector(
      ViewerStateSelectors.selectItems,
      selectActiveCommlinkId,
      ActiveCommlinkFormulas.resolveNode,
    )

  /** The Items that can fill the Runner's Active Commlink slot. */
  export const selectActiveCommlinkCandidates: Selector<{ items: ItemCatalog }, ItemData[]> = createMemoizedSelector(
    ViewerStateSelectors.selectItems,
    ActiveCommlinkFormulas.getCandidates,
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
    MatrixNodeFormulas.resolveItemNodes,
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

  const selectAgentHostNode: Selector<
    { runner: RunnerData, items: ItemCatalog },
    MatrixNodeData | undefined,
    { itemId: UUID }
  > = createMemoizedSelector(
    selectActivePrograms,
    selectAllNodes,
    SelectorOptions.itemId,
    (activePrograms, nodes, itemId) => AgentFormulas.findHostNode(itemId, activePrograms, nodes),
  )

  /**
   * The Response and Signal of the Agent at `itemId`, read live from the node it's Running on — see
   * `AgentFormulas.findHostNode` and `AgentFormulas.getHostedAttributes`.
   */
  export const selectAgentHostedAttributes: Selector<
    { runner: RunnerData, items: ItemCatalog },
    AgentHostedAttributes,
    { itemId: UUID }
  > = createMemoizedSelector(
    selectAgentHostNode,
    selectActivePrograms,
    AgentFormulas.getHostedAttributes,
  )
}
