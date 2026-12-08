import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import { RiEditLine } from "@remixicon/react"
import type { FC } from "react"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { LoanData } from "#data/finances/loanData.ts"
import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"
import { formatNuyen } from "#forms/nuyen/nuyen.tsx"
import { NuyenInput } from "#forms/nuyen/nuyenInput.tsx"
import { balanceAfterLedgerAction } from "#state/runner/nuyen/nuyenLedger.ts"

import type { FinancesLedgerScreen, LedgerEntryDraft } from "./financesLedgerScreen.ts"
import { isLedgerEntryDraftValid, isNewLoanScreen, ledgerActionsFor, NEW_LOAN_ID } from "./financesLedgerScreen.ts"
import { nuyenLedgerActionColor, nuyenLedgerActionLabel } from "./nuyenLedgerActionDisplay.ts"

interface LedgerEntryFormProps {
  /** The `id` of the `<form>`, so a Save button outside it can submit it. */
  formId: string
  screen: FinancesLedgerScreen
  draft: LedgerEntryDraft
  /** The balance of the account the entry is for. */
  balance: number
  onChange: (changes: Partial<LedgerEntryDraft>) => void
  onSubmit: () => void
  /** Loan screens only: the Loans to pick between, what picking one does, and how to edit the picked Loan. */
  loanPicker?: {
    loans: LoanData[]
    onPick: (loanId: UUID) => void
    onEdit: () => void
  }
}

/** The fields of a ledger entry: which Loan, what action, how much, and why. */
export const LedgerEntryForm: FC<LedgerEntryFormProps> = ({
  formId,
  screen,
  draft,
  balance,
  onChange,
  onSubmit,
  loanPicker,
}) => {
  const isValid = isLedgerEntryDraftValid(screen, draft)
  const isSet = draft.action === NuyenLedgerAction.set
  const accentColor = `${nuyenLedgerActionColor[draft.action]}.main`
  const showNuyenLink = screen.kind === "loan" && !isSet

  const handleActionChange = (action: NuyenLedgerAction) => {
    onChange({ action, amount: action === NuyenLedgerAction.set ? balance : undefined })
  }

  return (
    <Box
      component="form"
      id={formId}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (isValid) onSubmit()
      }}
      sx={{ borderBottomStyle: "solid", borderBottomColor: accentColor }}
    >
      <Stack>
        {loanPicker && screen.kind === "loan" && (
          <Stack direction="row">
            <TextField
              select
              label="Loan"
              value={screen.loanId}
              onChange={(event) => loanPicker.onPick(event.target.value)}
              sx={{ flexGrow: 1 }}
            >
              {loanPicker.loans.map((loan) => (
                <MenuItem key={loan.id} value={loan.id}>{`${loan.lender} · ${formatNuyen(loan.amount)}`}</MenuItem>
              ))}
              <MenuItem value={NEW_LOAN_ID}>+ New loan…</MenuItem>
            </TextField>

            {!isNewLoanScreen(screen) && (
              <Button
                variant="outlined"
                aria-label="Edit loan"
                onClick={loanPicker.onEdit}
                sx={{ aspectRatio: "1 / 1", minWidth: "unset", padding: 1 }}
              >
                <RiEditLine size={18} />
              </Button>
            )}
          </Stack>
        )}

        {isNewLoanScreen(screen) && (
          <Stack direction="row">
            <TextField
              label="Lender"
              placeholder="e.g. Fixer"
              required
              value={draft.lender}
              onChange={(event) => onChange({ lender: event.target.value })}
              sx={{ flex: 1 }}
            />
            <TextField
              label="Interest %"
              type="number"
              placeholder="0"
              value={draft.interestRate}
              onChange={(event) => onChange({ interestRate: event.target.value })}
              slotProps={{ htmlInput: { min: 0, step: 0.1, style: { textAlign: "right" } } }}
              sx={{ width: 110 }}
            />
          </Stack>
        )}

        <Stack direction="row">
          <TextField
            select
            label="Action"
            value={draft.action}
            onChange={(event) => handleActionChange(event.target.value as NuyenLedgerAction)}
            sx={{ width: 140, flexShrink: 0 }}
            slotProps={{ select: { sx: { color: accentColor, fontWeight: "bold" } } }}
          >
            {ledgerActionsFor(screen).map((action) => (
              <MenuItem key={action} value={action}>{nuyenLedgerActionLabel[action]}</MenuItem>
            ))}
          </TextField>
          <NuyenInput
            label={isSet ? "New balance" : "Amount"}
            value={draft.amount}
            onChange={(amount) => onChange({ amount })}
          />
        </Stack>

        <TextField
          label="Memo"
          placeholder="Optional"
          fullWidth
          value={draft.memo}
          onChange={(event) => onChange({ memo: event.target.value })}
        />

        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", minHeight: 32 }}>
          {showNuyenLink
            ? (
                <FormControlLabel
                  control={(
                    <Checkbox
                      checked={draft.linkedToNuyen}
                      onChange={(event) => onChange({ linkedToNuyen: event.target.checked })}
                    />
                  )}
                  label={draft.action === NuyenLedgerAction.borrow ? "Also deposit to Nuyen" : "Pay from Nuyen"}
                />
              )
            : <span />}
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {"After: "}
            <Typography component="strong" variant="body2" sx={{ color: isValid ? accentColor : "text.secondary" }}>
              {isValid ? formatNuyen(balanceAfterLedgerAction(balance, draft.action, draft.amount ?? 0)) : "—"}
            </Typography>
          </Typography>
        </Stack>
      </Stack>
    </Box>
  )
}
