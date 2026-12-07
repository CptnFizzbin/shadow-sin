import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

export namespace NuyenSelectors {
  export const select = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.nuyen,
  )

  export const selectAmount = createMemoizedSelector(
    select,
    (nuyen) => nuyen.current,
  )

  /** Every change to the Runner's Nuyen, oldest first. */
  export const selectLedger = createMemoizedSelector(
    select,
    (nuyen) => nuyen.ledger,
  )

  export const selectLoans = createMemoizedSelector(
    select,
    (nuyen) => nuyen.loans,
  )

  /** The balance owed across every Loan. */
  export const selectLoansTotal = createMemoizedSelector(
    selectLoans,
    (loans) => loans.reduce((sum, loan) => sum + loan.amount, 0),
  )
}
