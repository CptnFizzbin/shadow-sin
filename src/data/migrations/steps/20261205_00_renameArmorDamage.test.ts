import { describe, expect, it } from "vitest"

import migration from "./20261205_00_renameArmorDamage.ts"

describe.concurrent("renameArmorDamage", () => {
  it("renames an Armor's damage to armorDamage", () => {
    // Arrange
    const character = {
      _data_: { items: { a: { itemType: "armor", ballistic: 6, impact: 4, damage: { ballistic: 2, impact: 1 } } } },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({
      itemType: "armor",
      ballistic: 6,
      impact: 4,
      armorDamage: { ballistic: 2, impact: 1 },
    })
  })

  it("leaves an Armor without damage untouched", () => {
    // Arrange
    const character = { _data_: { items: { a: { itemType: "armor", ballistic: 6, impact: 4 } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({ itemType: "armor", ballistic: 6, impact: 4 })
  })

  it("leaves other gear's damage untouched", () => {
    // Arrange
    const character = { _data_: { items: { a: { itemType: "vehicle", damage: { physical: 3 } } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({ itemType: "vehicle", damage: { physical: 3 } })
  })

  it("handles a runner with no items", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })

  it("is idempotent", () => {
    // Arrange
    const character = { _data_: { items: { a: { itemType: "armor", damage: { ballistic: 1, impact: 0 } } } } }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
