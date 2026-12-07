import ButtonBase from "@mui/material/ButtonBase"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { RiArrowRightSLine } from "@remixicon/react"
import type { FC } from "react"

import type { LoanData } from "#data/finances/loanData.ts"
import { calculateMonthlyInterest } from "#data/finances/loanData.ts"
import { formatNuyen } from "#forms/nuyen/nuyen.tsx"

interface LoanCardProps {
  loan: LoanData
  onClick: (loan: LoanData) => void
}

/** A Loan in the Loans list: lender, balance owed, rate and monthly interest; opens the Loan's ledger. */
export const LoanCard: FC<LoanCardProps> = ({ loan, onClick }) => (
  <Paper sx={{ borderColor: "rgba(var(--mui-palette-warning-mainChannel) / 0.5)" }}>
    <ButtonBase onClick={() => onClick(loan)} sx={{ width: "100%", padding: 1.5, textAlign: "left" }}>
      <Stack sx={{ flex: 1, minWidth: 0, gap: 0.5 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline" }}>
          <Typography noWrap sx={{ fontWeight: "bold", fontSize: 14 }}>{loan.lender}</Typography>
          <Typography variant="h3" component="span" sx={{ color: "warning.main", lineHeight: 1 }}>
            {formatNuyen(loan.amount)}
          </Typography>
        </Stack>
        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>{`${loan.interestRate}% / month`}</Typography>
          <Typography variant="body2" sx={{ color: "error.main" }}>
            {`−${formatNuyen(calculateMonthlyInterest(loan))} / mo`}
          </Typography>
        </Stack>
      </Stack>
      <RiArrowRightSLine aria-hidden size={18} color="var(--mui-palette-text-secondary)" />
    </ButtonBase>
  </Paper>
)
