import { describe, expect, it } from "vitest"

import migration from "./20261204_01_addActiveCommlink.ts"

const commlink = { itemType: "device", deviceType: "commlink", items: { parentId: null } }

describe.concurrent("addActiveCommlink", () => {
  it("puts the first carried top-level Commlink in the slot", () => {
    // Arrange
    const character = {
      biology: { metatype: "Human" },
      gameState: { matrix: {} },
      _data_: { items: { gun: { itemType: "firearm", items: { parentId: null } }, link: commlink, other: commlink } },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gameState?.matrix?.activeCommlinkId).toBe("link")
  })

  it.for([
    { item: { ...commlink, state: "stashed" }, case: "a Stashed Commlink" },
    { item: { ...commlink, matrix: false }, case: "a Commlink with no node" },
    { item: { ...commlink, items: { parentId: "bag" } }, case: "an attached Commlink" },
    { item: { ...commlink, deviceType: "other" }, case: "a Device that isn't a Commlink" },
  ])("leaves the slot empty for $case", ({ item }) => {
    // Arrange
    const character = { biology: { metatype: "Human" }, gameState: { matrix: {} }, _data_: { items: { link: item } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gameState?.matrix).not.toHaveProperty("activeCommlinkId")
  })

  it("leaves an AI's slot empty", () => {
    // Arrange
    const character = { biology: { metatype: "AI" }, gameState: { matrix: {} }, _data_: { items: { link: commlink } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gameState?.matrix).not.toHaveProperty("activeCommlinkId")
  })

  it("keeps a slot that's already filled", () => {
    // Arrange
    const character = {
      biology: { metatype: "Human" },
      gameState: { matrix: { activeCommlinkId: "other" } },
      _data_: { items: { link: commlink, other: commlink } },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gameState?.matrix?.activeCommlinkId).toBe("other")
  })

  it("is idempotent", () => {
    // Arrange
    const character = { biology: { metatype: "Human" }, gameState: { matrix: {} }, _data_: { items: { link: commlink } } }

    // Act
    const result = migration.up(migration.up(character))

    // Assert
    expect(result).toEqual(migration.up(character))
  })
})
