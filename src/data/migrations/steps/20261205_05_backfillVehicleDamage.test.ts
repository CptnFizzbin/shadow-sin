import { describe, expect, it } from "vitest"

import migration from "./20261205_05_backfillVehicleDamage.ts"

describe.concurrent("backfillVehicleDamage", () => {
  it("gives a Vehicle without damage an undamaged Physical track", () => {
    // Arrange
    const character = { _data_: { items: { car: { itemType: "vehicle" } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.car).toEqual({ itemType: "vehicle", damage: { physical: 0 } })
  })

  it("fills in a missing Physical track on an existing damage record", () => {
    // Arrange
    const character = { _data_: { items: { car: { itemType: "vehicle", damage: {} } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.car.damage).toEqual({ physical: 0 })
  })

  it("keeps a Vehicle's existing damage and leaves other Items alone", () => {
    // Arrange
    const character = {
      _data_: { items: { car: { itemType: "vehicle", damage: { physical: 3 } }, gun: { itemType: "weapon" } } },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items).toEqual({
      car: { itemType: "vehicle", damage: { physical: 3 } },
      gun: { itemType: "weapon" },
    })
  })

  it("is idempotent", () => {
    // Arrange
    const character = { _data_: { items: { car: { itemType: "vehicle" } } } }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
