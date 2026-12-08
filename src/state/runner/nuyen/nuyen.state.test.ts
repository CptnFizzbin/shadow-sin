import { describe, expect, it } from "vitest"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { LoanData } from "#data/finances/loanData.ts"
import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { sellItem } from "#state/runner/items/items.actions.ts"
import { buyKarma } from "#state/runner/karma/karma.actions.ts"
import { prepayLifestyle } from "#state/runner/lifestyle/lifestyle.actions.ts"

import {
  addLoan,
  applyInterestToLoan,
  depositNuyen,
  recordLoanEntry,
  setNuyenAmount,
  updateLoan,
  withdrawNuyen,
} from "./nuyen.actions.ts"
import { nuyenReducer } from "./nuyen.state.ts"

const fixerLoanId = "00000000-0000-0000-0000-000000000001" as UUID

const makeLoan = (loan: Partial<LoanData> = {}): LoanData => ({
  id: fixerLoanId,
  lender: "Fixer",
  amount: 5_000,
  interestRate: 5,
  ledger: [],
  ...loan,
})

const makeNuyen = (nuyen: Partial<RunnerData["nuyen"]> = {}): RunnerData["nuyen"] => ({
  current: 1_000,
  loans: [],
  ledger: [],
  ...nuyen,
})

describe.concurrent("nuyenReducer", () => {
  describe("Nuyen entries", () => {
    it("deposits nuyen with a Deposit entry", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = nuyenReducer(state, depositNuyen(500, "  Run payout  "))

      // Assert
      expect(next.current).toBe(1_500)
      expect(next.ledger).toEqual([expect.objectContaining({
        action: NuyenLedgerAction.deposit,
        change: 500,
        balance: 1_500,
        memo: "Run payout",
      })])
    })

    it("withdraws nuyen with a Withdraw entry and no memo when none is given", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = nuyenReducer(state, withdrawNuyen(300, " "))

      // Assert
      expect(next.current).toBe(700)
      expect(next.ledger).toEqual([expect.objectContaining({ action: NuyenLedgerAction.withdraw, change: -300, balance: 700 })])
      expect(next.ledger[0].memo).toBeUndefined()
    })

    it("sets the balance with a Set balance entry whose change is the difference", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = nuyenReducer(state, setNuyenAmount(400))

      // Assert
      expect(next.current).toBe(400)
      expect(next.ledger).toEqual([expect.objectContaining({ action: NuyenLedgerAction.set, change: -600, balance: 400 })])
    })

    it("appends entries oldest first", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = [depositNuyen(100), withdrawNuyen(50)].reduce(nuyenReducer, state)

      // Assert
      expect(next.ledger.map((entry) => entry.balance)).toEqual([1_100, 1_050])
    })

    it("credits an Item's sale price with a Deposit entry", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = nuyenReducer(state, sellItem({
        id: crypto.randomUUID() as UUID,
        salePrice: 250,
        sellAttachments: true,
        memo: "Sold Ares Predator",
      }))

      // Assert
      expect(next.current).toBe(1_250)
      expect(next.ledger).toEqual([expect.objectContaining({ action: NuyenLedgerAction.deposit, memo: "Sold Ares Predator" })])
    })

    it("records bought karma's nuyen cost as a Withdraw entry", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = nuyenReducer(state, buyKarma(1, 250))

      // Assert
      expect(next.current).toBe(750)
      expect(next.ledger).toEqual([expect.objectContaining({
        action: NuyenLedgerAction.withdraw,
        change: -250,
        memo: "Bought 1 karma for 250¥",
      })])
    })

    it("records a lifestyle prepayment as a Withdraw entry", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = nuyenReducer(state, prepayLifestyle({ months: 2, nuyenCost: 400 }))

      // Assert
      expect(next.current).toBe(600)
      expect(next.ledger).toEqual([expect.objectContaining({ memo: "Prepaid 2 months of lifestyle" })])
    })
  })

  describe("Loan entries", () => {
    it("opens a Loan with a Borrow entry and deposits the amount on Nuyen in the same write", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = nuyenReducer(state, addLoan({
        lender: " Loan shark ",
        interestRate: 20,
        amount: 2_500,
        memo: "Bail money",
        linkedToNuyen: true,
      }))

      // Assert
      expect(next.loans).toEqual([expect.objectContaining({
        lender: "Loan shark",
        amount: 2_500,
        interestRate: 20,
        ledger: [expect.objectContaining({ action: NuyenLedgerAction.borrow, change: 2_500, balance: 2_500, memo: "Bail money" })],
      })])
      expect(next.current).toBe(3_500)
      expect(next.ledger).toEqual([expect.objectContaining({
        action: NuyenLedgerAction.deposit,
        change: 2_500,
        memo: "Borrowed from Loan shark: Bail money",
      })])
    })

    it("opens an unlinked Loan without touching Nuyen", () => {
      // Arrange
      const state = makeNuyen()

      // Act
      const next = nuyenReducer(state, addLoan({ lender: "Fixer", interestRate: 0, amount: 100, linkedToNuyen: false }))

      // Assert
      expect(next.loans).toHaveLength(1)
      expect(next.current).toBe(1_000)
      expect(next.ledger).toEqual([])
    })

    it("repays a Loan from Nuyen with an entry on each ledger", () => {
      // Arrange
      const state = makeNuyen({ loans: [makeLoan()] })

      // Act
      const next = nuyenReducer(state, recordLoanEntry(fixerLoanId, {
        action: NuyenLedgerAction.repay,
        amount: 400,
        linkedToNuyen: true,
      }))

      // Assert
      expect(next.loans[0].amount).toBe(4_600)
      expect(next.loans[0].ledger).toEqual([expect.objectContaining({ action: NuyenLedgerAction.repay, change: -400 })])
      expect(next.current).toBe(600)
      expect(next.ledger).toEqual([expect.objectContaining({
        action: NuyenLedgerAction.withdraw,
        change: -400,
        memo: "Repaid Fixer",
      })])
    })

    it("borrows more on a Loan without touching Nuyen when unlinked", () => {
      // Arrange
      const state = makeNuyen({ loans: [makeLoan()] })

      // Act
      const next = nuyenReducer(state, recordLoanEntry(fixerLoanId, {
        action: NuyenLedgerAction.borrow,
        amount: 1_000,
        linkedToNuyen: false,
      }))

      // Assert
      expect(next.loans[0].amount).toBe(6_000)
      expect(next.current).toBe(1_000)
      expect(next.ledger).toEqual([])
    })

    it("never touches Nuyen when setting a Loan's balance", () => {
      // Arrange
      const state = makeNuyen({ loans: [makeLoan()] })

      // Act
      const next = nuyenReducer(state, recordLoanEntry(fixerLoanId, {
        action: NuyenLedgerAction.set,
        amount: 4_000,
        linkedToNuyen: true,
      }))

      // Assert
      expect(next.loans[0].amount).toBe(4_000)
      expect(next.loans[0].ledger).toEqual([expect.objectContaining({ action: NuyenLedgerAction.set, change: -1_000 })])
      expect(next.ledger).toEqual([])
    })

    it("adds a month's interest with an Interest entry", () => {
      // Arrange
      const state = makeNuyen({ loans: [makeLoan({ amount: 5_010 })] })

      // Act
      const next = nuyenReducer(state, applyInterestToLoan(fixerLoanId))

      // Assert
      expect(next.loans[0].amount).toBe(5_261)
      expect(next.loans[0].ledger).toEqual([expect.objectContaining({
        action: NuyenLedgerAction.interest,
        change: 251,
        memo: "Monthly interest (5%)",
      })])
    })

    it("edits a Loan's details without touching its balance or ledger", () => {
      // Arrange
      const ledger = nuyenReducer(makeNuyen({ loans: [makeLoan()] }), applyInterestToLoan(fixerLoanId)).loans[0].ledger
      const state = makeNuyen({ loans: [makeLoan({ ledger })] })

      // Act
      const next = nuyenReducer(state, updateLoan({ id: fixerLoanId, lender: "Fence", interestRate: 2, notes: "Pay by Friday" }))

      // Assert
      expect(next.loans[0]).toEqual(makeLoan({ lender: "Fence", interestRate: 2, notes: "Pay by Friday", ledger }))
    })
  })
})
