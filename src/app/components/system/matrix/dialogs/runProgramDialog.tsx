import Alert from "@mui/material/Alert"
import Button from "@mui/material/Button"
import FormControlLabel from "@mui/material/FormControlLabel"
import Radio from "@mui/material/Radio"
import RadioGroup from "@mui/material/RadioGroup"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"
import { useId, useState } from "react"

import { MatrixNodeFields } from "#app/components/system/matrix/form/matrixNodeFields.tsx"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { ProgramData } from "#data/items/programData.ts"
import { AccessLevel, AccessLevelLabels } from "#data/matrix/accessLevel.ts"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import { KnownNodeSchema } from "#data/matrix/knownNode.ts"
import type { MatrixNodeData } from "#data/matrix/matrixNodeData.ts"
import { useKnownNodeForm } from "#forms/matrix/useKnownNodeForm.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"
import { MatrixSelectors } from "#state/runner/gameState/matrix/matrix.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialog } from "#ui/dialog/useDialog.tsx"
import { Label } from "#ui/text/label.tsx"

const NEW_NODE = "new"

/** Access Levels below User, on which a Program can't run (advisory only — see `docs/features/0014-matrix-interactions.md`). */
const INSUFFICIENT_ACCESS_LEVELS: ReadonlySet<AccessLevel> = new Set([AccessLevel.none, AccessLevel.public])

// A node one of the Runner's own Items presents carries no Access Level: the Runner owns it.
const getAccessLevel = (node: MatrixNodeData | KnownNode): AccessLevel | undefined =>
  "accessLevel" in node ? node.accessLevel : undefined

const describeNode = (node: MatrixNodeData) => {
  const accessLevel = getAccessLevel(node)
  return [
    `Sys ${MatrixNodeFormulas.getAttribute(node, AttributeKey.system)}`,
    `FWL ${MatrixNodeFormulas.getAttribute(node, AttributeKey.firewall)}`,
    `Rsp ${MatrixNodeFormulas.getAttribute(node, AttributeKey.response)}`,
    `Sig ${MatrixNodeFormulas.getAttribute(node, AttributeKey.signal)}`,
    accessLevel === undefined ? "Own gear" : AccessLevelLabels[accessLevel],
  ].join(" · ")
}

interface RunProgramDialogProps extends ControlledDialogProps<void> {
  program: ProgramData
}

const RunProgramDialog: FC<RunProgramDialogProps> = ({ ctrl, program }) => {
  const dispatch = useRunnerStoreDispatch()
  const formId = useId()
  const nodes = useRunnerSelector(MatrixSelectors.selectAllNodes)
  const activePrograms = useRunnerSelector(MatrixSelectors.selectActivePrograms)

  const runningNodeIds = new Set(
    activePrograms.filter((activeProgram) => activeProgram.sourceId === program.id).map(({ nodeId }) => nodeId),
  )
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    () => nodes.find((node) => !runningNodeIds.has(node.id))?.id ?? NEW_NODE,
  )
  const selectedNode = useRunnerSelector(MatrixSelectors.selectNodeById, { nodeId: selectedNodeId })
  const selectedAccessLevel = selectedNode && getAccessLevel(selectedNode)

  const runOn = (nodeId: string) => {
    dispatch(Actions.gameState.matrix.startActiveProgram({ sourceId: program.id, nodeId }))
    ctrl.close()
  }

  const form = useKnownNodeForm({
    onSubmit: (rawNode) => {
      const addNodeAction = Actions.gameState.matrix.addKnownNode(KnownNodeSchema.parse(rawNode))
      dispatch(addNodeAction)
      runOn(addNodeAction.payload.id)
    },
  })

  const handleSubmit = () => {
    if (selectedNodeId === NEW_NODE) form.handleSubmit()
    else runOn(selectedNodeId)
  }

  return (
    <ControlledDialog ctrl={ctrl} onClose={false}>
      <Dialog.Title>{`Run ${program.name}`}</Dialog.Title>
      <Dialog.Content>
        <form
          id={formId}
          onSubmit={(e) => {
            e.preventDefault()
            handleSubmit()
          }}
        >
          <Stack sx={{ padding: 1 }}>
            <Label>Node</Label>
            <RadioGroup
              aria-label="Node"
              value={selectedNodeId}
              onChange={(_, value) => setSelectedNodeId(value)}
            >
              {nodes.map((node) => {
                const isRunning = runningNodeIds.has(node.id)

                return (
                  <FormControlLabel
                    key={node.id}
                    value={node.id}
                    disabled={isRunning}
                    control={<Radio />}
                    label={(
                      <Stack sx={{ gap: 0 }}>
                        <Typography>{isRunning ? `${node.name} (running)` : node.name}</Typography>
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                          {describeNode(node)}
                        </Typography>
                      </Stack>
                    )}
                  />
                )
              })}

              <FormControlLabel value={NEW_NODE} control={<Radio />} label="New Node" />
            </RadioGroup>

            {selectedAccessLevel !== undefined && INSUFFICIENT_ACCESS_LEVELS.has(selectedAccessLevel) && (
              <Alert severity="warning">
                Running a Program on a Known Node needs at least User access.
              </Alert>
            )}

            {selectedNodeId === NEW_NODE && <MatrixNodeFields form={form} />}
          </Stack>
        </form>
      </Dialog.Content>
      <Dialog.Actions>
        <Button color="secondary" onClick={() => ctrl.close()}>
          Cancel
        </Button>

        <Button type="submit" color="secondary" variant="contained" form={formId}>
          Run
        </Button>
      </Dialog.Actions>
    </ControlledDialog>
  )
}

interface UseRunProgramDialogProps {
  program: ProgramData
}

/**
 * Opens a dialog to start `program` Running on a chosen node — a Known Node or a node one of the
 * Runner's Items presents — or on a new Known Node added from the dialog.
 */
export const useRunProgramDialog = () => useDialog<void, UseRunProgramDialogProps>(
  (ctrl, props) => <RunProgramDialog ctrl={ctrl} {...props} />,
)
