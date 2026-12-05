import Button from "@mui/material/Button"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { RiAddLine } from "@remixicon/react"
import type { FC } from "react"

import { PowerPoints } from "#app/components/builder/powerPoints.tsx"
import { PowerCard } from "#app/components/ui/cards/powerCard/powerCard.tsx"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { AdeptPowerData } from "#data/powers/adeptPowerData.ts"
import { useEntitySelector } from "#state/entity/useEntitySelector.ts"
import { AdeptPowersSelectors } from "#state/runner/adeptPowers/adeptPowers.selector.ts"
import { AttrSelectors } from "#state/runner/attributes/attributes.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

import { useAdeptPowerFormDialog } from "./dialogs/adeptPowerFormDialog.tsx"

export const AdeptPowersList: FC = () => {
  const dispatch = useRunnerStoreDispatch()
  const adeptPowers = useRunnerSelector(AdeptPowersSelectors.selectAll)
  const powerPointsUsed = useRunnerSelector(AdeptPowersSelectors.selectUsed)
  const powerPointsMax = useEntitySelector(AttrSelectors.selectValue, { key: AttributeKey.magic })
  const adeptPowerFormDialog = useAdeptPowerFormDialog()

  const savePower = (power: AdeptPowerData) => dispatch(Actions.adeptPowers.savePower(power))
  const removePower = (power: AdeptPowerData) => dispatch(Actions.adeptPowers.removePower(power.id))

  const handleAddPower = async () => {
    const saved = await adeptPowerFormDialog.open()
    if (saved) savePower(saved)
  }

  const handleEditPower = async (power: AdeptPowerData) => {
    const saved = await adeptPowerFormDialog
      .open({ power, onDelete: () => removePower(power) })
    if (saved) savePower(saved)
  }

  return (
    <Stack>
      <PowerPoints value={powerPointsUsed} total={powerPointsMax} />

      {adeptPowers.length === 0 && (
        <Typography color="text.secondary">
          No adept powers added yet.
        </Typography>
      )}

      {adeptPowers.map((power) => (
        <PowerCard
          key={power.id}
          power={power}
          onOpen={() => handleEditPower(power)}
        />
      ))}

      <Button
        startIcon={<RiAddLine />}
        color="secondary"
        variant="outlined"
        onClick={handleAddPower}
      >
        Add Power
      </Button>

      {adeptPowerFormDialog.outlet}
    </Stack>
  )
}
