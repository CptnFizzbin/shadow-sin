import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { EntityData } from "#data/entities/entityData.ts"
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

        const getParent = (entity: EntityData) => {
          const parentId = items[entity.id]?.items.parentId
          return parentId ? items[parentId] : undefined
        }
        return MatrixNodeFormulas.resolveNode(item, getParent)
      },
    )
}
