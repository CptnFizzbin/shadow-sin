import Button from "@mui/material/Button"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { calculateMonthlyInterest } from "#data/finances/loanData.ts"
import { Nuyen } from "#forms/nuyen/nuyen.tsx"
import { LifestyleSelectors } from "#state/runner/lifestyle/lifestyle.selector.ts"
import { NuyenSelectors } from "#state/runner/nuyen/nuyen.selector.ts"
import { selectNetWorth } from "#state/runner/nuyen/useNetWorth.tsx"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

import { useEndOfMonthDialog } from "./endOfMonth/endOfMonthDialog.tsx"
import { FinancesSummary } from "./financesSummary.tsx"
import { LifestyleSection } from "./lifestyle/lifestyleSection.tsx"

export const FinancesSection: FC = () => {
  const endOfMonthDialog = useEndOfMonthDialog()

  const netWorth = useRunnerSelector(selectNetWorth)
  const loans = useRunnerSelector(NuyenSelectors.selectLoans)

  const lifestyleMonthsPaid = useRunnerSelector(LifestyleSelectors.selectMonthsPaid)
  const lifestyleUpkeep = useRunnerSelector(LifestyleSelectors.selectUpkeep)

  const monthlyNuyenCost = lifestyleUpkeep > 0 && lifestyleMonthsPaid === 0 ? lifestyleUpkeep : 0
  const monthlyInterest = loans
    .filter((l) => l.interestRate > 0)
    .reduce((sum, l) => sum + calculateMonthlyInterest(l), 0)
  const totalMonthlyExpenses = monthlyNuyenCost + monthlyInterest

  return (
    <Stack>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "flex-end" }}>
        <Button
          size="small"
          variant="outlined"
          color="warning"
          onClick={() => endOfMonthDialog.open()}
        >
          End of Month{totalMonthlyExpenses > 0 && <> — <Nuyen amount={totalMonthlyExpenses} /></>}
        </Button>
      </Stack>

      <FinancesSummary />

      <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "right" }}>
        {"Net worth: "}
        <Typography component="span" variant="body2" sx={{ color: netWorth < 0 ? "error.main" : "text.primary" }}>
          <Nuyen amount={netWorth} />
        </Typography>
      </Typography>

      <LifestyleSection />

      {endOfMonthDialog.outlet}
    </Stack>
  )
}
