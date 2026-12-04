import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { ItemList } from "#app/components/entities/items/card/itemList.tsx"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import { MatrixSelectors } from "#state/runner/gameState/matrix/matrix.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { useConfirmDialog } from "#ui/dialog/confirmDialog.tsx"

import { useKnownNodeFormDialog } from "./dialogs/knownNodeFormDialog.tsx"
import { MatrixNodeCard } from "./matrixNodeCard.tsx"

export const KnownNodesList: FC = () => {
  const dispatch = useRunnerStoreDispatch()
  const knownNodes = useRunnerSelector(MatrixSelectors.selectKnownNodes)
  const activeNodeId = useRunnerSelector(MatrixSelectors.selectActiveNodeId)
  const activePrograms = useRunnerSelector(MatrixSelectors.selectActivePrograms)
  const confirmDialog = useConfirmDialog()
  const knownNodeFormDialog = useKnownNodeFormDialog()

  const handleRemove = async (node: KnownNode) => {
    if (await confirmDialog.confirm({
      title: `Remove ${node.name}?`,
      body: "Are you sure you want to remove this Known Node? This action cannot be undone.",
      confirmLabel: "Remove",
    })) {
      dispatch(Actions.gameState.matrix.removeKnownNode(node.id))
    }
  }

  return (
    <Stack>
      <Typography>Known Nodes</Typography>

      {knownNodes.length === 0 && (
        <Typography color="text.secondary" sx={{ pl: 1 }}>
          No Known Nodes yet
        </Typography>
      )}

      {knownNodes.map((node) => (
        <MatrixNodeCard
          key={node.id}
          node={node}
          runningProgramCount={activePrograms.filter((program) => program.nodeId === node.id).length}
          isActive={node.id === activeNodeId}
          onEdit={() => knownNodeFormDialog.open({ node })}
          onRemove={() => handleRemove(node)}
          onSetActive={() => dispatch(Actions.gameState.matrix.setActiveNode(node.id))}
          onDeactivate={() => dispatch(Actions.gameState.matrix.clearActiveNode())}
        />
      ))}

      <ItemList.AddItemButton onClick={() => knownNodeFormDialog.open()}>Add Known Node</ItemList.AddItemButton>

      {confirmDialog.outlet}
      {knownNodeFormDialog.outlet}
    </Stack>
  )
}
