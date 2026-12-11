import Button from "@mui/material/Button"
import type { FC } from "react"

import type { CombatantInput } from "#forms/initiativeTracker/useCombatantForm.ts"
import { useCombatantForm } from "#forms/initiativeTracker/useCombatantForm.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import type { ControlledDialogProps } from "@cptn-fizzbin/dialog-ctrl"
import { useDialog } from "@cptn-fizzbin/dialog-ctrl"

import { CombatantFormFields } from "./combatantFormFields.tsx"

const CombatantFormDialog: FC<ControlledDialogProps<CombatantInput>> = ({ ctrl }) => {
  const form = useCombatantForm({
    onSubmit: (combatant) => ctrl.close(combatant),
  })

  return (
    <ControlledDialog ctrl={ctrl} maxWidth="sm" onClose={false}>
      <Dialog.Title>Add Unit</Dialog.Title>
      <Dialog.Content dividers>
        <CombatantFormFields form={form} />
      </Dialog.Content>
      <Dialog.Actions>
        <Button onClick={() => ctrl.close()}>Cancel</Button>
        <Button variant="contained" color="primary" onClick={() => form.handleSubmit()}>Add</Button>
      </Dialog.Actions>
    </ControlledDialog>
  )
}

export const useCombatantFormDialog = () => useDialog<CombatantInput>(
  (ctrl) => <CombatantFormDialog ctrl={ctrl} />,
)
