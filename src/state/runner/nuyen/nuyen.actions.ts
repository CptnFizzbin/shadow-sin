import { createAction } from "@reduxjs/toolkit"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { LoanData } from "#data/finances/loanData.ts"
import type { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"
import { createNuyenLedgerStamp } from "#data/finances/nuyenLedgerEntry.ts"

const trimMemo = (memo: string | undefined) => memo?.trim() || undefined

const nuyenEntryPayload = (amount: number, memo?: string) => ({
  payload: { amount, memo: trimMemo(memo), stamp: createNuyenLedgerStamp() },
})

/** Overwrites the Runner's Nuyen with `amount`, recording a Set balance entry with an optional `memo`. */
export const setNuyenAmount = createAction("nuyen/setAmount", nuyenEntryPayload)

/** Adds `amount` to the Runner's Nuyen, recording a Deposit entry with an optional `memo`. */
export const depositNuyen = createAction("nuyen/deposit", nuyenEntryPayload)

/** Takes `amount` from the Runner's Nuyen, recording a Withdraw entry with an optional `memo`. */
export const withdrawNuyen = createAction("nuyen/withdraw", nuyenEntryPayload)

/** The ledger actions a Player can record against an existing Loan. */
export type LoanEntryAction = NuyenLedgerAction.borrow | NuyenLedgerAction.repay | NuyenLedgerAction.set

/** A Player's entry against a Loan, as the Loan's ledger records it. */
interface LoanEntry {
  action: LoanEntryAction
  /** The amount borrowed or repaid, or the new balance for `set`. */
  amount: number
  memo?: string
  /** Whether a borrow also deposits, or a repay also withdraws, the same amount on the Runner's Nuyen. */
  linkedToNuyen: boolean
}

/**
 * Records `entry` on the Loan `loanId`. A linked borrow or repay changes the Runner's Nuyen in the same write, with an
 * entry on each ledger; a `set` never touches the Runner's Nuyen.
 */
export const recordLoanEntry = createAction("nuyen/recordLoanEntry", (loanId: UUID, entry: LoanEntry) => ({
  payload: {
    loanId,
    ...entry,
    memo: trimMemo(entry.memo),
    stamp: createNuyenLedgerStamp(),
    nuyenStamp: createNuyenLedgerStamp(),
  },
}))

/** A new Loan, opened by borrowing its first amount. */
interface NewLoan extends Pick<LoanData, "lender" | "interestRate" | "notes"> {
  /** The amount first borrowed. */
  amount: number
  memo?: string
  /** Whether the amount borrowed is also deposited on the Runner's Nuyen. */
  linkedToNuyen: boolean
}

/** Opens a Loan with a Borrow entry for its first amount, generating the Loan's id. */
export const addLoan = createAction("nuyen/addLoan", (loan: NewLoan) => ({
  payload: {
    ...loan,
    id: crypto.randomUUID() as UUID,
    lender: loan.lender.trim(),
    memo: trimMemo(loan.memo),
    stamp: createNuyenLedgerStamp(),
    nuyenStamp: createNuyenLedgerStamp(),
  },
}))

/** Edits a Loan's details; its balance only changes through ledger entries. */
export const updateLoan = createAction<Pick<LoanData, "id" | "lender" | "interestRate" | "notes">>("nuyen/updateLoan")

/** Deletes a Loan and its ledger without paying it off. */
export const removeLoan = createAction<UUID>("nuyen/removeLoan")

/** Adds a month's interest to the Loan `loanId`, recording an Interest entry. */
export const applyInterestToLoan = createAction("nuyen/applyInterestToLoan", (loanId: UUID) => ({
  payload: { loanId, stamp: createNuyenLedgerStamp() },
}))
