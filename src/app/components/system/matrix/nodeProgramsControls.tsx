import Button from "@mui/material/Button"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { ItemType } from "#data/items/itemType.ts"
import type { ProgramData } from "#data/items/programData.ts"
import { MatrixSelectors } from "#state/runner/gameState/matrix/matrix.selector.ts"
import { useGearFilter } from "#state/runner/items/gearHooks.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

interface NodeProgramsControlsProps {
  nodeId: string
}

/**
 * A Load Program picker over the Runner's owned Programs, plus the Programs currently running on the node
 * `nodeId`, each with a stop control. A Program already running on the node isn't offered again.
 *
 * @param nodeId - the id of the Known Node the controls act on
 */
export const NodeProgramsControls: FC<NodeProgramsControlsProps> = ({ nodeId }) => {
  const dispatch = useRunnerStoreDispatch()
  const activePrograms = useRunnerSelector(MatrixSelectors.selectActivePrograms)
  const ownedPrograms = useGearFilter((item): item is ProgramData => item.itemType === ItemType.program)

  const runningIds = new Set(
    activePrograms.filter((activeProgram) => activeProgram.nodeId === nodeId).map(({ sourceId }) => sourceId),
  )
  const runningPrograms = ownedPrograms.filter((program) => runningIds.has(program.id))
  const loadablePrograms = ownedPrograms.filter((program) => !runningIds.has(program.id))

  return (
    <Stack sx={{ gap: 1 }}>
      <TextField
        select
        sx={{ minWidth: "10rem" }}
        size="small"
        label="Load Program"
        value=""
        disabled={loadablePrograms.length === 0}
        onChange={(event) => dispatch(
          Actions.gameState.matrix.startActiveProgram({ sourceId: event.target.value, nodeId }),
        )}
      >
        {loadablePrograms.map((program) => (
          <MenuItem key={program.id} value={program.id}>{program.name}</MenuItem>
        ))}
      </TextField>

      {runningPrograms.map((program) => (
        <Stack key={program.id} direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
          <Typography>{program.name}</Typography>
          <Button
            size="small"
            color="warning"
            aria-label={`Stop ${program.name}`}
            onClick={() => dispatch(Actions.gameState.matrix.stopActiveProgram({ sourceId: program.id, nodeId }))}
          >
            Stop
          </Button>
        </Stack>
      ))}
    </Stack>
  )
}
