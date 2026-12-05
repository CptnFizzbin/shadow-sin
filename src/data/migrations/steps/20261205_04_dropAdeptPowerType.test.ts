import { describe, expect, it } from "vitest"

import migration from "./20261205_04_dropAdeptPowerType.ts"

describe.concurrent("dropAdeptPowerType", () => {
  it("drops an Adept Power's type", () => {
    // Arrange
    const character = { powers: [{ kind: "adeptPower", type: "adeptPower", name: "Killing Hands" }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.powers).toEqual([{ kind: "adeptPower", name: "Killing Hands" }])
  })

  it("handles a runner with no powers", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })

  it("is idempotent", () => {
    // Arrange
    const character = { powers: [{ kind: "adeptPower", type: "adeptPower" }] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
