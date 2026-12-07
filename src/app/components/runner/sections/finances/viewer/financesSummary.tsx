import Stack from "@mui/material/Stack"
import type { FC } from "react"

import { NuyenSelectors } from "#state/runner/nuyen/nuyen.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

import { useFinancesLedgerDialog } from "./ledger/financesLedgerDialog.tsx"
import { FinancesSummaryTile } from "./ledger/financesSummaryTile.tsx"

/** The Runner's Nuyen and total Loans side by side; each opens its side of the Finances ledger. */
export const FinancesSummary: FC = () => {
  const ledgerDialog = useFinancesLedgerDialog()

  const nuyenBalance = useRunnerSelector(NuyenSelectors.selectAmount)
  const loanCount = useRunnerSelector(NuyenSelectors.selectLoans).length
  const loansTotal = useRunnerSelector(NuyenSelectors.selectLoansTotal)

  return (
    <Stack direction="row">
      <FinancesSummaryTile
        label="Nuyen"
        amount={nuyenBalance}
        color={nuyenBalance < 0 ? "error.main" : "text.primary"}
        onClick={() => ledgerDialog.open({ view: "nuyen" })}
      />
      <FinancesSummaryTile
        label="Loans"
        amount={loansTotal}
        color={loansTotal > 0 ? "warning.main" : "text.primary"}
        caption={loanCount === 1 ? "1 loan" : `${loanCount} loans`}
        onClick={() => ledgerDialog.open({ view: "loans" })}
      />
      {ledgerDialog.outlet}
    </Stack>
  )
}
