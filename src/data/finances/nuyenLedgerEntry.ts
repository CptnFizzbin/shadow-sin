import type { UUID } from "#common/uuid/uuidUtils.ts"
import { uuid } from "#common/uuid/uuidUtils.ts"

/**
 * What a ledger entry did to its account's balance.
 *
 * - `deposit` / `withdraw` — nuyen added to or taken from the Runner's Nuyen
 * - `borrow` / `repay` — a Loan's balance raised by more borrowing, or lowered by a repayment
 * - `interest` — a Loan's balance raised by a month's interest at End of Month
 * - `set` — the balance overwritten with a new value, for corrections
 */
export enum NuyenLedgerAction {
  deposit = "deposit",
  withdraw = "withdraw",
  borrow = "borrow",
  repay = "repay",
  interest = "interest",
  set = "set",
}

/** When and under which id a ledger entry is written; created when the action is, so reducers stay pure. */
export interface NuyenLedgerStamp {
  id: UUID
  /** ISO 8601 timestamp of when the entry was written. */
  timestamp: string
}

/**
 * One append-only entry in the history of the Runner's Nuyen or of one Loan. The account's stored balance is the
 * source of truth; each entry snapshots the balance it left behind.
 */
export interface NuyenLedgerEntry extends NuyenLedgerStamp {
  action: NuyenLedgerAction
  /** Signed change to the balance: positive when it rose, negative when it fell. */
  change: number
  /** The account's balance right after this entry. */
  balance: number
  /** What the entry was for, e.g. `"Run payout"`. */
  memo?: string
}

/** @returns a fresh id and the current time, for the ledger entries one action writes */
export const createNuyenLedgerStamp = (): NuyenLedgerStamp => ({
  id: uuid.v7(),
  timestamp: new Date().toISOString(),
})
