import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"

export const nuyenLedgerActionLabel: Record<NuyenLedgerAction, string> = {
  [NuyenLedgerAction.deposit]: "Deposit",
  [NuyenLedgerAction.withdraw]: "Withdraw",
  [NuyenLedgerAction.borrow]: "Borrow",
  [NuyenLedgerAction.repay]: "Repay",
  [NuyenLedgerAction.interest]: "Interest",
  [NuyenLedgerAction.set]: "Set balance",
}

/** The palette colour each action is shown in: green for money gained or debt cleared, red for money lost. */
export const nuyenLedgerActionColor: Record<NuyenLedgerAction, "success" | "error" | "warning" | "primary"> = {
  [NuyenLedgerAction.deposit]: "success",
  [NuyenLedgerAction.withdraw]: "error",
  [NuyenLedgerAction.borrow]: "warning",
  [NuyenLedgerAction.repay]: "success",
  [NuyenLedgerAction.interest]: "error",
  [NuyenLedgerAction.set]: "primary",
}
