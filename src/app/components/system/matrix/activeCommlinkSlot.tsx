import FormControl from "@mui/material/FormControl"
import InputLabel from "@mui/material/InputLabel"
import MenuItem from "@mui/material/MenuItem"
import Select from "@mui/material/Select"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { MatrixAttributeKey } from "#rules/matrix/matrixNodeFormulas.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"
import { MatrixSelectors } from "#state/runner/gameState/matrix/matrix.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { StatChip } from "#ui/chips/statChip.tsx"

const MATRIX_STAT_LABELS: { key: MatrixAttributeKey, label: string }[] = [
  { key: AttributeKey.system, label: "Sys" },
  { key: AttributeKey.firewall, label: "FW" },
  { key: AttributeKey.response, label: "Rsp" },
  { key: AttributeKey.signal, label: "Sig" },
]

const EMPTY_SLOT = ""

/** Picks the Device in the Runner's Active Commlink slot and shows the Matrix attributes it gives them. */
export const ActiveCommlinkSlot: FC = () => {
  const dispatch = useRunnerStoreDispatch()
  const activeCommlinkId = useRunnerSelector(MatrixSelectors.selectActiveCommlinkId)
  const commlinkNode = useRunnerSelector(MatrixSelectors.selectActiveCommlinkNode)
  const candidates = useRunnerSelector(MatrixSelectors.selectActiveCommlinkCandidates)

  // A slot holding a Device that can't currently fill it (e.g. Stashed) shows as empty, so the
  // Select never holds a value it has no option for.
  const selectedId = commlinkNode ? (activeCommlinkId ?? EMPTY_SLOT) : EMPTY_SLOT

  return (
    <Stack>
      <FormControl fullWidth size="small">
        <InputLabel>Active Commlink</InputLabel>
        <Select
          value={selectedId}
          label="Active Commlink"
          onChange={(event) => dispatch(event.target.value === EMPTY_SLOT
            ? Actions.gameState.matrix.clearActiveCommlink()
            : Actions.gameState.matrix.setActiveCommlink(event.target.value))}
        >
          <MenuItem value={EMPTY_SLOT}>
            <em>None</em>
          </MenuItem>
          {candidates.map((device) => (
            <MenuItem key={device.id} value={device.id}>{device.name}</MenuItem>
          ))}
        </Select>
      </FormControl>

      {commlinkNode
        ? (
            <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: "wrap" }}>
              {MATRIX_STAT_LABELS.map(({ key, label }) => (
                <StatChip key={key} label={`${label} ${MatrixNodeFormulas.getAttribute(commlinkNode, key)}`} />
              ))}
            </Stack>
          )
        : (
            <Typography color="text.secondary" sx={{ pl: 1 }}>
              No Active Commlink — your Matrix attributes are 0
            </Typography>
          )}
    </Stack>
  )
}
