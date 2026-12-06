import { describe, expect, it } from "vitest"

import migration from "./20261205_10_renameAdeptPowers.ts"

const killingHands = { kind: "adeptPower", id: "00000000-0000-4000-8000-000000000001", name: "Killing Hands" }

describe.concurrent("renameAdeptPowers", () => {
  it("renames the Runner's powers to adeptPowers", () => {
    // Arrange
    const character = { powers: [killingHands] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({ adeptPowers: [killingHands] })
  })

  it("keeps adeptPowers the Runner already has alongside its powers", () => {
    // Arrange
    const combatSense = { ...killingHands, id: "00000000-0000-4000-8000-000000000002", name: "Combat Sense" }
    const character = { adeptPowers: [killingHands], powers: [combatSense] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({ adeptPowers: [killingHands, combatSense] })
  })

  it("leaves a runner without powers unchanged", () => {
    // Arrange
    const character = { adeptPowers: [killingHands] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual(character)
  })

  it("is idempotent", () => {
    // Arrange
    const character = { powers: [killingHands] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
