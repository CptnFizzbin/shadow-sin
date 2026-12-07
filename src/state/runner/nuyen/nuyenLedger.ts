import type { NuyenLedgerEntry, NuyenLedgerStamp } from "#data/finances/nuyenLedgerEntry.ts"
import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"

/**
 * The balance an account is left with once a ledger action is applied.
 *
 * @param balance - the account's balance before the action
 * @param action - what the action does to the balance
 * @param amount - the amount moved, or the new balance for `set`
 * @returns the account's balance after the action
 */
export function balanceAfterLedgerAction(balance: number, action: NuyenLedgerAction, amount: number): number {
  switch (action) {
    case NuyenLedgerAction.deposit:
    case NuyenLedgerAction.borrow:
    case NuyenLedgerAction.interest:
      return balance + amount
    case NuyenLedgerAction.withdraw:
    case NuyenLedgerAction.repay:
      return balance - amount
    case NuyenLedgerAction.set:
      return amount
  }
}

/**
 * Builds the ledger entry for an action applied to an account.
 *
 * @param stamp - the entry's id and timestamp
 * @param balance - the account's balance before the action
 * @param action - what the action does to the balance
 * @param amount - the amount moved, or the new balance for `set`
 * @param memo - what the entry was for
 * @returns the entry, whose `balance` is the account's new balance
 */
export function createNuyenLedgerEntry(
  stamp: NuyenLedgerStamp,
  balance: number,
  action: NuyenLedgerAction,
  amount: number,
  memo: string | undefined,
): NuyenLedgerEntry {
  const balanceAfter = balanceAfterLedgerAction(balance, action, amount)
  return { ...stamp, action, change: balanceAfter - balance, balance: balanceAfter, memo }
}
