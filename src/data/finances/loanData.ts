import type { UUID } from "#common/uuid/uuidUtils.ts"

import type { NuyenLedgerEntry } from "./nuyenLedgerEntry.ts"

export interface LoanData {
  id: UUID
  lender: string
  /** The balance still owed. */
  amount: number
  /** Monthly interest, as a percentage of the balance owed. */
  interestRate: number
  notes?: string
  /** Every change to this Loan's balance, oldest first. */
  ledger: NuyenLedgerEntry[]
}

export function calculateMonthlyInterest(loan: Pick<LoanData, "amount" | "interestRate">): number {
  if (loan.interestRate <= 0) return 0
  return Math.ceil(loan.amount * loan.interestRate / 100)
}
