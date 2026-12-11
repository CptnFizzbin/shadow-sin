import Button from "@mui/material/Button"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import type { FC } from "react"
import { useState } from "react"

import type { LoanData } from "#data/finances/loanData.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useConfirmDialog } from "#ui/dialog/confirmDialog.tsx"
import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialog } from "#ui/dialog/useDialog.tsx"

/** How the Loan dialog closed: `"removed"` when the Player deleted the Loan. */
type LoanDialogResult = "saved" | "removed"

interface LoanDialogProps extends ControlledDialogProps<LoanDialogResult> {
  loan: LoanData
}

/** Edits a Loan's lender, interest rate and notes, or removes the Loan. Its balance changes through the ledger. */
const LoanDialog: FC<LoanDialogProps> = ({ ctrl, loan }) => {
  const dispatch = useRunnerStoreDispatch()
  const confirmDialog = useConfirmDialog()

  const [lender, setLender] = useState(loan.lender)
  const [interestRate, setInterestRate] = useState(loan.interestRate)
  const [notes, setNotes] = useState(loan.notes ?? "")

  const handleSave = () => {
    dispatch(Actions.nuyen.updateLoan({ id: loan.id, lender: lender.trim(), interestRate, notes }))
    ctrl.close("saved")
  }

  const handleRemove = async () => {
    const confirmed = await confirmDialog.confirm({
      title: "Remove loan?",
      body: "The loan and its ledger are deleted. The balance owed is not paid off.",
      confirmLabel: "Remove",
    })
    if (!confirmed) return
    dispatch(Actions.nuyen.removeLoan(loan.id))
    ctrl.close("removed")
  }

  return (
    <ControlledDialog ctrl={ctrl} maxWidth="xs">
      <Dialog.Title>Edit Loan</Dialog.Title>
      <Dialog.Content>
        <Stack sx={{ gap: 2, padding: 1 }}>
          <TextField
            label="Lender"
            fullWidth
            required
            value={lender}
            onChange={(event) => setLender(event.target.value)}
          />
          <TextField
            label="Monthly Interest Rate (%)"
            fullWidth
            type="number"
            value={interestRate}
            onChange={(event) => setInterestRate(Number(event.target.value))}
            slotProps={{ htmlInput: { min: 0, step: 0.1 } }}
          />
          <TextField
            label="Notes"
            fullWidth
            multiline
            minRows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </Stack>
        {confirmDialog.outlet}
      </Dialog.Content>
      <Dialog.Actions>
        <Button color="error" onClick={handleRemove} sx={{ marginRight: "auto" }}>Remove</Button>
        <Button color="secondary" onClick={() => ctrl.close()}>Cancel</Button>
        <Button color="secondary" variant="contained" onClick={handleSave} disabled={!lender.trim()}>Save</Button>
      </Dialog.Actions>
    </ControlledDialog>
  )
}

export const useLoanDialog = () => useDialog<LoanDialogResult, { loan: LoanData }>(
  (ctrl, props) => <LoanDialog ctrl={ctrl} {...props} />,
)
