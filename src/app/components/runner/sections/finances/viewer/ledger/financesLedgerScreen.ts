import type { UUID } from "#common/uuid/uuidUtils.ts"
import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"

/** Stands in for a Loan id while the Player is opening a new Loan. */
export const NEW_LOAN_ID = "new"

/** Where the Finances ledger dialog is: the Nuyen ledger, the list of Loans, or one Loan's ledger. */
export type FinancesLedgerScreen =
  | { kind: "nuyen" }
  | { kind: "loanList" }
  | { kind: "loan", loanId: UUID | typeof NEW_LOAN_ID }

/** The entry a Player is filling in on a ledger screen. */
export interface LedgerEntryDraft {
  action: NuyenLedgerAction
  amount: number | undefined
  memo: string
  /** Loan Borrow/Repay only: whether the Runner's Nuyen moves too. */
  linkedToNuyen: boolean
  /** New Loan only. */
  lender: string
  /** New Loan only: monthly interest as a percentage, as typed. */
  interestRate: string
}

export const isNewLoanScreen = (screen: FinancesLedgerScreen) =>
  screen.kind === "loan" && screen.loanId === NEW_LOAN_ID

/**
 * @param screen - the screen the Player is on
 * @returns the actions a Player can pick on `screen`, the first being the default
 */
export function ledgerActionsFor(screen: FinancesLedgerScreen): NuyenLedgerAction[] {
  if (screen.kind === "nuyen") return [NuyenLedgerAction.deposit, NuyenLedgerAction.withdraw, NuyenLedgerAction.set]
  if (isNewLoanScreen(screen)) return [NuyenLedgerAction.borrow]
  return [NuyenLedgerAction.borrow, NuyenLedgerAction.repay, NuyenLedgerAction.set]
}

/**
 * The draft a Player starts from on `screen`. The previous draft's action carries over when `screen` offers it, and
 * its Nuyen link always does.
 *
 * @param screen - the screen the draft is for
 * @param balance - the balance of the account `screen` shows; Set balance starts from it
 * @param previous - the draft from the screen the Player just left, if any
 * @returns the starting draft for `screen`
 */
export function initialLedgerEntryDraft(
  screen: FinancesLedgerScreen,
  balance: number,
  previous?: LedgerEntryDraft,
): LedgerEntryDraft {
  const actions = ledgerActionsFor(screen)
  const action = previous && actions.includes(previous.action) ? previous.action : actions[0]
  return {
    action,
    amount: action === NuyenLedgerAction.set ? balance : undefined,
    memo: "",
    linkedToNuyen: previous?.linkedToNuyen ?? true,
    lender: "",
    interestRate: "",
  }
}

/**
 * @param screen - the screen the draft is on
 * @param draft - the entry the Player is filling in
 * @returns whether `draft` can be saved on `screen`
 */
export function isLedgerEntryDraftValid(screen: FinancesLedgerScreen, draft: LedgerEntryDraft): boolean {
  if (draft.amount === undefined) return false
  if (draft.action !== NuyenLedgerAction.set && draft.amount <= 0) return false
  if (isNewLoanScreen(screen) && draft.lender.trim() === "") return false
  return true
}
