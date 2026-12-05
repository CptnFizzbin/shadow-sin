import { describe, expect, it } from "vitest"

import migration from "./20261205_10_storeSpiritCritterPowers.ts"

describe.concurrent("storeSpiritCritterPowers", () => {
  it("fills in a Spirit's optional power from the critter-power catalogue", () => {
    // Arrange
    const character = { spirits: [{ name: "Howling Sirocco", optionalPowers: ["Fear"] }] }

    // Act
    const result = migration.up(character)

    // Assert
    const spirit = result.spirits?.[0]
    expect(spirit).not.toHaveProperty("optionalPowers")
    expect(spirit?.critterPowers).toEqual([
      expect.objectContaining({
        kind: "critterPower",
        id: expect.any(String),
        name: "Fear",
        rollType: "Opposed",
        description: expect.any(String),
      }),
    ])
  })

  it("keeps a variant power's full name", () => {
    // Arrange
    const character = { spirits: [{ optionalPowers: ["Elemental Attack (Air)"] }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.spirits?.[0].critterPowers).toEqual([
      expect.objectContaining({ name: "Elemental Attack (Air)", description: expect.any(String) }),
    ])
  })

  it("keeps a power the catalogue doesn't know as a Critter Power with just its name", () => {
    // Arrange
    const character = { spirits: [{ optionalPowers: ["Homebrew Glow"] }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.spirits?.[0].critterPowers).toEqual([
      { kind: "critterPower", id: expect.any(String), name: "Homebrew Glow" },
    ])
  })

  it("reads optional powers stored as powers", () => {
    // Arrange
    const character = { spirits: [{ powers: ["Guard"] }] }

    // Act
    const result = migration.up(character)

    // Assert
    const spirit = result.spirits?.[0]
    expect(spirit).not.toHaveProperty("powers")
    expect(spirit?.critterPowers).toEqual([expect.objectContaining({ name: "Guard" })])
  })

  it("gives a Spirit without optional powers an empty list", () => {
    // Arrange
    const character = { spirits: [{ name: "Watcher" }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.spirits).toEqual([{ name: "Watcher", critterPowers: [] }])
  })

  it("handles a runner with no spirits", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })

  it("is idempotent", () => {
    // Arrange
    const character = { spirits: [{ optionalPowers: ["Fear", "Homebrew Glow"] }] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
