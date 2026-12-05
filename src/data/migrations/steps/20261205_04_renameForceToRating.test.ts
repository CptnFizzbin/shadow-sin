import { describe, expect, it } from "vitest"

import migration from "./20261205_04_renameForceToRating.ts"

describe.concurrent("renameForceToRating", () => {
  it("renames a Spirit's and a Sprite's force to rating", () => {
    // Arrange
    const character = {
      spirits: [{ name: "Fire Spirit", force: 4, services: { max: 2, used: 0 } }],
      sprites: [{ name: "Courier", force: 3, services: { max: 1, used: 1 } }],
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.spirits).toEqual([{ name: "Fire Spirit", rating: 4, services: { max: 2, used: 0 } }])
    expect(result.sprites).toEqual([{ name: "Courier", rating: 3, services: { max: 1, used: 1 } }])
  })

  it("renames a Focus's force to rating and leaves other Items alone", () => {
    // Arrange
    const character = {
      _data_: {
        items: {
          focus: { itemType: "magical", magicalType: "focus", focusType: "Power", force: 2 },
          other: { itemType: "other", force: 5 },
        },
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items).toEqual({
      focus: { itemType: "magical", magicalType: "focus", focusType: "Power", rating: 2 },
      other: { itemType: "other", force: 5 },
    })
  })

  it("handles a runner with no spirits, sprites or items", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })

  it("is idempotent", () => {
    // Arrange
    const character = { spirits: [{ force: 6 }], sprites: [{ rating: 2 }] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
    expect(twice).toEqual({ spirits: [{ rating: 6 }], sprites: [{ rating: 2 }] })
  })
})
