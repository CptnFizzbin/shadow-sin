import { describe, expect, it } from "vitest"

import migration from "./20261205_00_backfillVehicleDamage.ts"

describe.concurrent("backfillVehicleDamage", () => {
  it("adds an empty damage to a Vehicle that has none", () => {
    // Arrange
    const character = { _data_: { items: { a: { itemType: "vehicle", speed: 5 } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({ itemType: "vehicle", speed: 5, damage: {} })
  })

  it("leaves a Vehicle's existing damage untouched, even when partial or empty", () => {
    // Arrange
    const character = {
      _data_: {
        items: {
          a: { itemType: "vehicle", damage: { physical: 3 } },
          b: { itemType: "vehicle", damage: {} },
        },
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({ itemType: "vehicle", damage: { physical: 3 } })
    expect(result._data_?.items?.b).toEqual({ itemType: "vehicle", damage: {} })
  })

  it("leaves non-Vehicle gear untouched", () => {
    // Arrange
    const character = { _data_: { items: { a: { itemType: "armor" } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({ itemType: "armor" })
  })

  it("tolerates a runner with no items", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })
})
