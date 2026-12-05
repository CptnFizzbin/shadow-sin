import { describe, expect, it } from "vitest"

import { calculateBondedFociBp, getFocusBondingBp } from "./fociUtils.ts"

describe.concurrent("getFocusBondingBp", () => {
  it("costs one BP per point of Force", () => {
    // Arrange
    const focus = { rating: 4 }

    // Act
    const bp = getFocusBondingBp(focus)

    // Assert
    expect(bp).toBe(4)
  })
})

describe.concurrent("calculateBondedFociBp", () => {
  it("sums the Force of Bonded foci only", () => {
    // Arrange
    const foci = [
      { bonded: true, rating: 3 },
      { bonded: false, rating: 5 },
      { bonded: true, rating: 2 },
      { rating: 6 },
    ]

    // Act
    const bp = calculateBondedFociBp(foci)

    // Assert
    expect(bp).toBe(5)
  })

  it("costs nothing without Bonded foci", () => {
    // Arrange
    const foci = [{ bonded: false, rating: 5 }]

    // Act
    const bp = calculateBondedFociBp(foci)

    // Assert
    expect(bp).toBe(0)
  })
})
