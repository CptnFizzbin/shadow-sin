import Stack from "@mui/material/Stack"
import { useTheme } from "@mui/material/styles"
import useMediaQuery from "@mui/material/useMediaQuery"
import type { UnknownAction } from "@reduxjs/toolkit"
import type { FC } from "react"
import { useId, useState } from "react"

import { useLoanDialog } from "#app/components/runner/sections/finances/viewer/loans/loanDialog.tsx"
import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { LoanData } from "#data/finances/loanData.ts"
import { calculateMonthlyInterest } from "#data/finances/loanData.ts"
import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"
import { formatNuyen } from "#forms/nuyen/nuyen.tsx"
import type { LoanEntryAction } from "#state/runner/nuyen/nuyen.actions.ts"
import { NuyenSelectors } from "#state/runner/nuyen/nuyen.selector.ts"
import { balanceAfterLedgerAction } from "#state/runner/nuyen/nuyenLedger.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialog } from "#ui/dialog/useDialog.tsx"

import type { FinancesLedgerScreen, LedgerEntryDraft } from "./financesLedgerScreen.ts"
import { initialLedgerEntryDraft, isLedgerEntryDraftValid, NEW_LOAN_ID } from "./financesLedgerScreen.ts"
import { FinancesLedgerTitleBar } from "./financesLedgerTitleBar.tsx"
import { LedgerBalance } from "./ledgerBalance.tsx"
import { LedgerEntryForm } from "./ledgerEntryForm.tsx"
import { LedgerLoanCaption } from "./ledgerLoanCaption.tsx"
import { LedgerSwitchButton } from "./ledgerSwitchButton.tsx"
import { LedgerTable } from "./ledgerTable.tsx"
import { LoanListContent } from "./loanListContent.tsx"
import { nuyenLedgerActionColor } from "./nuyenLedgerActionDisplay.ts"

/** Which side of the Finances ledger the dialog opens on. */
type FinancesLedgerView = "nuyen" | "loans"

interface FinancesLedgerDialogProps extends ControlledDialogProps<void> {
  view: FinancesLedgerView
}

const nuyenEntryActions: Partial<Record<NuyenLedgerAction, (amount: number, memo?: string) => UnknownAction>> = {
  [NuyenLedgerAction.deposit]: Actions.nuyen.depositNuyen,
  [NuyenLedgerAction.withdraw]: Actions.nuyen.withdrawNuyen,
  [NuyenLedgerAction.set]: Actions.nuyen.setNuyenAmount,
}

const screenTitle = (screen: FinancesLedgerScreen, loan: LoanData | undefined) => {
  if (screen.kind === "nuyen") return "Nuyen"
  if (screen.kind === "loanList") return "Loans"
  return loan?.lender ?? "New loan"
}

/**
 * The Runner's Nuyen ledger, and the Loans list with each Loan's ledger. Each ledger screen has an entry form whose
 * Save records a Deposit, Withdraw, Borrow, Repay or Set balance.
 */
const FinancesLedgerDialog: FC<FinancesLedgerDialogProps> = ({ ctrl, view }) => {
  const theme = useTheme()
  const isNarrowViewport = useMediaQuery(theme.breakpoints.down("sm"))
  const formId = useId()
  const dispatch = useRunnerStoreDispatch()
  const loanDialog = useLoanDialog()

  const nuyenBalance = useRunnerSelector(NuyenSelectors.selectAmount)
  const nuyenLedger = useRunnerSelector(NuyenSelectors.selectLedger)
  const loans = useRunnerSelector(NuyenSelectors.selectLoans)
  const loansTotal = useRunnerSelector(NuyenSelectors.selectLoansTotal)

  const [screen, setScreen] = useState<FinancesLedgerScreen>(
    view === "nuyen" ? { kind: "nuyen" } : { kind: "loanList" },
  )
  const [draft, setDraft] = useState<LedgerEntryDraft>(() => initialLedgerEntryDraft(screen, nuyenBalance))

  const loan = screen.kind === "loan" ? loans.find((candidate) => candidate.id === screen.loanId) : undefined
  const balance = screen.kind === "nuyen" ? nuyenBalance : (loan?.amount ?? 0)

  const goTo = (next: FinancesLedgerScreen) => {
    const nextLoan = next.kind === "loan" ? loans.find((candidate) => candidate.id === next.loanId) : undefined
    const nextBalance = next.kind === "nuyen" ? nuyenBalance : (nextLoan?.amount ?? 0)
    setScreen(next)
    setDraft(initialLedgerEntryDraft(next, nextBalance, draft))
  }

  const handleBack = () => {
    if (screen.kind === "loan") goTo({ kind: "loanList" })
    else ctrl.close()
  }

  const handleSubmit = () => {
    const amount = draft.amount ?? 0
    const nextDraft = (next: FinancesLedgerScreen) =>
      initialLedgerEntryDraft(next, balanceAfterLedgerAction(balance, draft.action, amount), draft)

    if (screen.kind === "nuyen") {
      const recordOnNuyen = nuyenEntryActions[draft.action]
      if (!recordOnNuyen) return
      dispatch(recordOnNuyen(amount, draft.memo))
      setDraft(nextDraft(screen))
    } else if (screen.kind === "loan" && loan) {
      dispatch(Actions.nuyen.recordLoanEntry(loan.id, {
        action: draft.action as LoanEntryAction,
        amount,
        memo: draft.memo,
        linkedToNuyen: draft.linkedToNuyen,
      }))
      setDraft(nextDraft(screen))
    } else if (screen.kind === "loan") {
      const addLoanAction = Actions.nuyen.addLoan({
        lender: draft.lender,
        interestRate: Number(draft.interestRate) || 0,
        amount,
        memo: draft.memo,
        linkedToNuyen: draft.linkedToNuyen,
      })
      dispatch(addLoanAction)
      const openedLoanScreen: FinancesLedgerScreen = { kind: "loan", loanId: addLoanAction.payload.id }
      setScreen(openedLoanScreen)
      setDraft(nextDraft(openedLoanScreen))
    }
  }

  const handleEditLoan = async () => {
    if (!loan) return
    if (await loanDialog.open({ loan }) === "removed") goTo({ kind: "loanList" })
  }

  const isOnNuyen = screen.kind === "nuyen"
  const switchButton = (
    <LedgerSwitchButton
      label={isOnNuyen ? "Loans" : "Nuyen"}
      amount={isOnNuyen ? loansTotal : nuyenBalance}
      onClick={() => goTo(isOnNuyen ? { kind: "loanList" } : { kind: "nuyen" })}
    />
  )

  return (
    <ControlledDialog ctrl={ctrl} maxWidth="sm" fullScreen={isNarrowViewport}>
      <Dialog.Title>
        <FinancesLedgerTitleBar
          title={screenTitle(screen, loan)}
          onBack={handleBack}
          save={screen.kind === "loanList"
            ? undefined
            : {
                formId,
                disabled: !isLedgerEntryDraftValid(screen, draft),
                color: nuyenLedgerActionColor[draft.action],
              }}
        />
      </Dialog.Title>

      <Dialog.Content>
        {screen.kind === "loanList"
          ? (
              <LoanListContent
                loans={loans}
                loansTotal={loansTotal}
                switchButton={switchButton}
                onPickLoan={(picked) => goTo({ kind: "loan", loanId: picked.id })}
                onNewLoan={() => goTo({ kind: "loan", loanId: NEW_LOAN_ID })}
              />
            )
          : (
              <Stack>
                <Stack direction="row" sx={{ alignItems: "flex-end", justifyContent: "space-between" }}>
                  <LedgerBalance
                    label="Balance"
                    amount={balance}
                    color={screen.kind === "nuyen"
                      ? (balance < 0 ? "error.main" : "text.primary")
                      : (balance > 0 ? "warning.main" : "text.primary")}
                    caption={screen.kind === "loan" && (
                      <LedgerLoanCaption
                        description={loan
                          ? `${loan.interestRate}% / month · ${formatNuyen(calculateMonthlyInterest(loan))} interest / month`
                          : "Name the lender to open a new loan"}
                        onEdit={loan && handleEditLoan}
                      />
                    )}
                  />
                  {switchButton}
                </Stack>

                <LedgerEntryForm
                  formId={formId}
                  screen={screen}
                  draft={draft}
                  balance={balance}
                  onChange={(changes) => setDraft({ ...draft, ...changes })}
                  onSubmit={handleSubmit}
                  loanPicker={screen.kind === "loan"
                    ? { loans, onPick: (loanId: UUID) => goTo({ kind: "loan", loanId }) }
                    : undefined}
                />

                <LedgerTable entries={screen.kind === "nuyen" ? nuyenLedger : (loan?.ledger ?? [])} />
              </Stack>
            )}
        {loanDialog.outlet}
      </Dialog.Content>
    </ControlledDialog>
  )
}

export const useFinancesLedgerDialog = () => useDialog<void, { view: FinancesLedgerView }>(
  (ctrl, props) => <FinancesLedgerDialog ctrl={ctrl} {...props} />,
)
