import { describe, expect, it } from "vitest"

import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"

import { NuyenSelectors } from "./nuyen.selector.ts"

const stateFor = (runner: RunnerData) => ({ runner })

describe("NuyenSelectors.select", () => {
  it("returns the runner's nuyen record", () => {
    // Arrange
    const runner = runnerDataFactory()

    // Act / Assert
    expect(NuyenSelectors.select(stateFor(runner))).toBe(runner.nuyen)
  })
})

describe("NuyenSelectors.selectAmount", () => {
  it("returns the runner's current nuyen", () => {
    // Arrange
    const runner = runnerDataFactory({ afterBuild: (s) => {
      s.nuyen.current = 1500
    } })

    // Act / Assert
    expect(NuyenSelectors.selectAmount(stateFor(runner))).toBe(1500)
  })
})

describe("NuyenSelectors.selectLoans", () => {
  it("returns the runner's loans", () => {
    // Arrange
    const runner = runnerDataFactory()

    // Act / Assert
    expect(NuyenSelectors.selectLoans(stateFor(runner))).toBe(runner.nuyen.loans)
  })
})

describe("NuyenSelectors.selectLedger", () => {
  it("returns the runner's nuyen ledger", () => {
    // Arrange
    const runner = runnerDataFactory()

    // Act / Assert
    expect(NuyenSelectors.selectLedger(stateFor(runner))).toBe(runner.nuyen.ledger)
  })
})

describe("NuyenSelectors.selectLoansTotal", () => {
  it("sums the balance owed on every loan", () => {
    // Arrange
    const runner = runnerDataFactory({ afterBuild: (s) => {
      s.nuyen.loans = [
        { id: crypto.randomUUID(), lender: "Fixer", amount: 5_000, interestRate: 5, ledger: [] },
        { id: crypto.randomUUID(), lender: "Loan shark", amount: 2_500, interestRate: 20, ledger: [] },
      ]
    } })

    // Act
    const total = NuyenSelectors.selectLoansTotal(stateFor(runner))

    // Assert
    expect(total).toBe(7_500)
  })

  it("is zero without loans", () => {
    // Arrange
    const runner = runnerDataFactory()

    // Act / Assert
    expect(NuyenSelectors.selectLoansTotal(stateFor(runner))).toBe(0)
  })
})
