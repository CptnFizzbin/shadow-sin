import { describe, expect, it } from "vitest"

import migration from "./20261205_08_makeContactsEntities.ts"

describe.concurrent("makeContactsEntities", () => {
  it("gives a Contact its kind and keeps its id", () => {
    // Arrange
    const character = { contacts: [{ id: "00000000-0000-4000-8000-000000000001", name: "Fixer Sam" }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.contacts).toEqual([{ kind: "contact", id: "00000000-0000-4000-8000-000000000001", name: "Fixer Sam" }])
  })

  it("gives a Contact without an id a new UUID", () => {
    // Arrange
    const character = { contacts: [{ name: "Fixer Sam" }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.contacts?.[0].id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
  })

  it("handles a runner with no contacts", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })

  it("is idempotent", () => {
    // Arrange
    const character = { contacts: [{ name: "Fixer Sam" }] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
