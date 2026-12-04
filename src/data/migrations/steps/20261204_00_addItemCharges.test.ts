import { describe, expect, it } from "vitest"

import migration from "./20261204_00_addItemCharges.ts"

describe.concurrent("addItemCharges", () => {
  it("leaves an Item without charges untouched", () => {
    // Arrange
    const character = { _data_: { items: { a: { name: "Medkit" } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).toEqual({ name: "Medkit" })
  })

  it("keeps a valid charges track", () => {
    // Arrange
    const character = { _data_: { items: { a: { charges: { max: 3, used: 1, label: "Boosts" } } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a.charges).toEqual({ max: 3, used: 1, label: "Boosts" })
  })

  it.for([
    { charges: null, case: "null" },
    { charges: { used: 1 }, case: "missing max" },
    { charges: { max: 0, used: 0 }, case: "a max of 0" },
    { charges: { max: 2.5, used: 0 }, case: "a fractional max" },
  ])("drops charges with $case", ({ charges }) => {
    // Arrange
    const character = { _data_: { items: { a: { charges } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a).not.toHaveProperty("charges")
  })

  it.for([
    { used: 7, expected: 4, case: "used past max" },
    { used: -2, expected: 0, case: "negative used" },
    { used: "two", expected: 0, case: "non-numeric used" },
  ])("clamps $case", ({ used, expected }) => {
    // Arrange
    const character = { _data_: { items: { a: { charges: { max: 4, used } } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a.charges).toEqual({ max: 4, used: expected })
  })

  it("drops a non-text label", () => {
    // Arrange
    const character = { _data_: { items: { a: { charges: { max: 2, used: 0, label: 5 } } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a.charges).toEqual({ max: 2, used: 0 })
  })

  it("is idempotent", () => {
    // Arrange
    const character = { _data_: { items: { a: { charges: { max: 4, used: 9 } } } } }

    // Act
    const result = migration.up(migration.up(character))

    // Assert
    expect(result._data_?.items?.a.charges).toEqual({ max: 4, used: 4 })
  })
})
