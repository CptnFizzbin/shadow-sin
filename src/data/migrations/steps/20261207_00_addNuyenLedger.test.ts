import { describe, expect, it } from "vitest"

import migration from "./20261207_00_addNuyenLedger.ts"

describe.concurrent("addNuyenLedger", () => {
  it("opens the Nuyen ledger with the current balance", () => {
    // Arrange
    const character = { nuyen: { current: 12_500, loans: [] } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.nuyen?.ledger).toEqual([{
      id: expect.any(String),
      timestamp: expect.any(String),
      action: "set",
      change: 12_500,
      balance: 12_500,
      memo: "Opening balance",
    }])
  })

  it("opens each Loan's ledger with its balance owed", () => {
    // Arrange
    const character = { nuyen: { current: 0, loans: [{ lender: "Fixer", amount: 5_000, interestRate: 5 }] } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.nuyen?.loans?.[0]).toEqual({
      lender: "Fixer",
      amount: 5_000,
      interestRate: 5,
      ledger: [expect.objectContaining({ action: "set", change: 5_000, balance: 5_000, memo: "Opening balance" })],
    })
  })

  it("starts a zero balance with an empty ledger", () => {
    // Arrange
    const character = { nuyen: { current: 0, loans: [{ amount: 0 }] } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.nuyen?.ledger).toEqual([])
    expect(result.nuyen?.loans?.[0].ledger).toEqual([])
  })

  it("handles a runner without nuyen", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })

  it("is idempotent", () => {
    // Arrange
    const character = { nuyen: { current: 300, loans: [{ amount: 1_000 }] } }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
