import { describe, expect, it } from "vitest"

import migration from "./20261205_02_renameQualityTypeToPolarity.ts"

describe.concurrent("renameQualityTypeToPolarity", () => {
  it("renames a Quality's type to polarity", () => {
    // Arrange
    const character = { qualities: [{ name: "Toughness", type: "positive" }, { name: "Uneducated", type: "negative" }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.qualities).toEqual([
      { name: "Toughness", polarity: "positive" },
      { name: "Uneducated", polarity: "negative" },
    ])
  })

  it("renames the Quality in a karma log entry", () => {
    // Arrange
    const character = {
      karma: { log: [{ improvement: { type: "learnQuality", quality: { type: "positive" } } }, {}] },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.karma?.log).toEqual([{ improvement: { type: "learnQuality", quality: { polarity: "positive" } } }, {}])
  })

  it("handles a runner with no qualities or karma log", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })

  it("is idempotent", () => {
    // Arrange
    const character = { qualities: [{ type: "negative" }] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
