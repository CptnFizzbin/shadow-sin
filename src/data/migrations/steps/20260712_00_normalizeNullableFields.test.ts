import { describe, expect, it } from "vitest"

import { LifestyleType } from "#data/finances/lifestyleType.ts"

import migration from "./20260712_00_normalizeNullableFields.ts"

describe.concurrent("20260712_00_normalizeNullableFields", () => {
  it("fills missing profile and biology fields with null", () => {
    // Arrange
    const character = { profile: {}, biology: {} }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.profile).toEqual({ archetype: null, description: null, personality: null, lifestyle: null })
    expect(result.biology).toEqual({ gender: null, age: null, weight: null, height: null })
  })

  it("preserves existing profile and biology values", () => {
    // Arrange
    const character = {
      profile: { archetype: "Face", description: "d", personality: "p", lifestyle: { quality: LifestyleType.Middle, monthsPaid: 1 } },
      biology: { gender: "F", age: 0, weight: "60kg", height: "170cm" },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.profile).toEqual(character.profile)
    expect(result.biology).toEqual(character.biology)
  })

  it("does not create profile or biology when absent", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).not.toHaveProperty("profile")
    expect(result).not.toHaveProperty("biology")
  })

  it("adds default initiative and a null tradition when missing", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.initiative).toEqual({ passesCompleted: [] })
    expect(result.tradition).toBeNull()
  })

  it("preserves existing initiative", () => {
    // Arrange
    const character = { initiative: { passesCompleted: [1, 2] } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.initiative).toEqual({ passesCompleted: [1, 2] })
  })

  it("is idempotent", () => {
    // Arrange
    const once = migration.up({ profile: {}, biology: {} })

    // Act
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
