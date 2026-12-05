import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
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

  const handleClearSession = async () => {
    if (await confirmDialog.confirm({
      title: "Clear Matrix session?",
      body: "This forgets every Known Node and stops every running Program. Are you sure you want to start a fresh Matrix session?",
      confirmLabel: "Clear Session",
    })) {
      dispatch(Actions.gameState.matrix.clearMatrixSession())
    }
  }

  return (
    <Stack>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
        <Typography>Known Nodes</Typography>
        <Button size="small" variant="outlined" color="warning" onClick={handleClearSession}>
          Clear Matrix Session
        </Button>
      </Stack>

      {knownNodes.length === 0 && (
        <Typography color="text.secondary" sx={{ pl: 1 }}>
          No Known Nodes yet
        </Typography>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
          gap: 1,
        }}
      >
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
      </Box>

      <ItemList.AddItemButton onClick={() => knownNodeFormDialog.open()}>Add Known Node</ItemList.AddItemButton>

      {confirmDialog.outlet}
      {knownNodeFormDialog.outlet}
    </Stack>
  )
}
