import Button from "@mui/material/Button"
import Divider from "@mui/material/Divider"
import Typography from "@mui/material/Typography"
import { RiAddLine } from "@remixicon/react"
import type { FC } from "react"
import { Fragment, useState } from "react"

import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialog } from "#ui/dialog/useDialog.tsx"

import { GameEffectRow } from "./gameEffectRow.tsx"
import { useGameEffectWizardDialog } from "./gameEffectWizard.tsx"

interface GameEffectsDialogProps extends ControlledDialogProps<GameEffectData[]> {
  initialEffects: GameEffectData[]
  /** Whether the effects belong to an Item; any other source can only reach the whole Runner. Defaults to `false`. */
  attachedToItem?: boolean
}

const GameEffectsDialog: FC<GameEffectsDialogProps> = ({
  ctrl,
  initialEffects,
  attachedToItem = false,
}) => {
  const [effects, setEffects] = useState<GameEffectData[]>(initialEffects)
  const wizardDialog = useGameEffectWizardDialog()

  const handleAdd = async () => {
    const created = await wizardDialog.open({ initialEffect: null, attachedToItem })
    if (created) setEffects((current) => [...current, created])
  }

  const handleEdit = async (index: number) => {
    const edited = await wizardDialog.open({ initialEffect: effects[index], attachedToItem })
    if (edited) setEffects((current) => current.map((existing, i) => (i === index ? edited : existing)))
  }

  const handleChange = (index: number, updated: GameEffectData) => {
    const newEffects = [...effects]
    newEffects[index] = updated
    setEffects(newEffects)
  }

  const handleRemove = (index: number) => {
    setEffects(effects.filter((_, i) => i !== index))
  }

  return (
    <ControlledDialog ctrl={ctrl} onClose={false} maxWidth="sm">
      <Dialog.Title>Effects</Dialog.Title>
      <Dialog.Content>
        {effects.length === 0 && (
          <Typography color="text.secondary" sx={{ textAlign: "center", py: 2 }}>
            No effects added yet.
          </Typography>
        )}

        {effects.map((effect, index) => (
          <Fragment key={index}>
            {index > 0 && <Divider />}
            <GameEffectRow
              effect={effect}
              onEdit={() => handleEdit(index)}
              onChange={(updated) => handleChange(index, updated)}
              onRemove={() => handleRemove(index)}
            />
          </Fragment>
        ))}

        <Button
          size="small"
          startIcon={<RiAddLine size={14} />}
          onClick={handleAdd}
          sx={{ alignSelf: "flex-start" }}
        >
          Add Effect
        </Button>

        {wizardDialog.outlet}
      </Dialog.Content>
      <Dialog.Actions>
        <Button onClick={() => ctrl.close()}>Cancel</Button>
        <Button
          variant="contained"
          onClick={() => ctrl.close(effects)}
        >
          Save
        </Button>
      </Dialog.Actions>
    </ControlledDialog>
  )
}

type UseGameEffectsDialogProps = Omit<GameEffectsDialogProps, keyof ControlledDialogProps<GameEffectData[]>>

export const useGameEffectsDialog = () => useDialog<GameEffectData[], UseGameEffectsDialogProps>(
  (ctrl, props) => <GameEffectsDialog ctrl={ctrl} {...props} />,
)
