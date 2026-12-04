import { describe, expect, it } from "vitest"

import migration from "./20261204_02_moveVehicleStatsToAttributes.ts"

describe.concurrent("moveVehicleStatsToAttributes", () => {
  it("moves all five stats into attributes and leaves accel and speed", () => {
    // Arrange
    const character = {
      _data_: {
        items: {
          a: { itemType: "vehicle", handling: 1, armor: 6, body: 4, pilot: 2, sensor: 3, accel: "2/4", speed: 5 },
        },
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({
      itemType: "vehicle",
      attributes: { handling: 1, armor: 6, body: 4, pilot: 2, sensors: 3 },
      accel: "2/4",
      speed: 5,
    })
  })

  it("moves only the stats a Vehicle has", () => {
    // Arrange
    const character = { _data_: { items: { a: { itemType: "vehicle", body: 3, accel: "1/2" } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({ itemType: "vehicle", attributes: { body: 3 }, accel: "1/2" })
  })

  it("leaves non-Vehicle gear untouched", () => {
    // Arrange
    const character = { _data_: { items: { a: { itemType: "armor", body: 3 } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({ itemType: "armor", body: 3 })
  })

  it("is idempotent", () => {
    // Arrange
    const character = { _data_: { items: { a: { itemType: "vehicle", handling: 1, sensor: 2 } } } }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
