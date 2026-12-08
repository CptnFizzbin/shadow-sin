import Button from "@mui/material/Button"
import Divider from "@mui/material/Divider"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { RiAddLine } from "@remixicon/react"
import type { FC, ReactNode } from "react"

import { LoanCard } from "#app/components/runner/sections/finances/viewer/loans/loanCard.tsx"
import type { LoanData } from "#data/finances/loanData.ts"

import { LedgerBalance } from "./ledgerBalance.tsx"

interface LoanListContentProps {
  loans: LoanData[]
  loansTotal: number
  /** The button that jumps to the Nuyen ledger. */
  switchButton: ReactNode
  onPickLoan: (loan: LoanData) => void
  onNewLoan: () => void
}

/** Every Loan, with the total owed; picking one opens its ledger. */
export const LoanListContent: FC<LoanListContentProps> = ({
  loans,
  loansTotal,
  switchButton,
  onPickLoan,
  onNewLoan,
}) => (
  <Stack>
    <Stack direction="row" sx={{ alignItems: "flex-end", justifyContent: "space-between" }}>
      <LedgerBalance label="Total owed" amount={loansTotal} color={loansTotal > 0 ? "warning.main" : "text.primary"} />
      {switchButton}
    </Stack>

    <Divider />

    {loans.length === 0 && (
      <Typography sx={{ color: "text.secondary", fontStyle: "italic" }}>No active loans</Typography>
    )}

    {loans.map((loan) => <LoanCard key={loan.id} loan={loan} onClick={onPickLoan} />)}

    <Button
      variant="outlined"
      color="warning"
      startIcon={<RiAddLine size={16} />}
      onClick={onNewLoan}
      sx={{ borderStyle: "dashed", minHeight: 48 }}
    >
      New loan
    </Button>
  </Stack>
)
