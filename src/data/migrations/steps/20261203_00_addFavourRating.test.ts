import { describe, expect, it } from "vitest"

import migration from "./20261203_00_addFavourRating.ts"

describe.concurrent("addFavourRating", () => {
  it("rates each unrated favour 1", () => {
    // Arrange
    const character = {
      contacts: [{ favours: [{ description: "Smuggling run", direction: "contactOwes" }] }],
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.contacts).toEqual([
      { favours: [{ description: "Smuggling run", direction: "contactOwes", rating: 1 }] },
    ])
  })

  it("keeps a favour's existing rating", () => {
    // Arrange
    const character = {
      contacts: [{ favours: [{ description: "Safehouse", direction: "runnerOwes", rating: 4 }] }],
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.contacts?.[0].favours?.[0].rating).toBe(4)
  })

  it("leaves contacts without favours and runners without contacts untouched", () => {
    // Arrange
    const withContacts = { contacts: [{}] }
    const withoutContacts = {}

    // Act
    const contactsResult = migration.up(withContacts)
    const noContactsResult = migration.up(withoutContacts)

    // Assert
    expect(contactsResult).toEqual({ contacts: [{}] })
    expect(noContactsResult).toEqual({})
  })

  it("is idempotent — running it twice produces the same result", () => {
    // Arrange
    const character = { contacts: [{ favours: [{ description: "Smuggling run", direction: "contactOwes" }] }] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
