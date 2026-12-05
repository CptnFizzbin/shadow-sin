import { describe, expect, it } from "vitest"

import migration from "./20261205_08_renameContactSkills.ts"

const skill = { id: "00000000-0000-4000-8000-000000000002", name: "Street Gangs", type: "knowledge" }
const favour = { description: "Safehouse", direction: "runnerOwes", rating: 1 }

describe.concurrent("renameContactSkills", () => {
  it("renames a Contact's skills to contactSkills", () => {
    // Arrange
    const character = { contacts: [{ name: "Fixer Sam", skills: [skill], favours: [favour] }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.contacts).toEqual([{ name: "Fixer Sam", contactSkills: [skill], favours: [favour] }])
  })

  it("gives a Contact without skills or favours empty lists", () => {
    // Arrange
    const character = { contacts: [{ name: "Fixer Sam" }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.contacts).toEqual([{ name: "Fixer Sam", contactSkills: [], favours: [] }])
  })

  it("keeps contactSkills a Contact already has alongside its skills", () => {
    // Arrange
    const other = { ...skill, id: "00000000-0000-4000-8000-000000000003", name: "Pistols" }
    const character = { contacts: [{ contactSkills: [skill], skills: [other] }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.contacts?.[0].contactSkills).toEqual([skill, other])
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
    const character = { contacts: [{ name: "Fixer Sam", skills: [skill] }] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
