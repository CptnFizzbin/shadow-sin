import { describe, expect, it } from "vitest"

import { isEntityWithInitiative } from "./entityWithInitiative.ts"

describe.concurrent("isEntityWithInitiative", () => {
  it("is true for an Entity with only its completed passes", () => {
    // Arrange
    const entity = { initiative: { passesCompleted: [] } }

    // Act
    const result = isEntityWithInitiative(entity)

    // Assert
    expect(result).toBe(true)
  })

  it("is true for an Entity with rolled initiative and extra passes", () => {
    // Arrange
    const entity = { initiative: { passesCompleted: [1], rolledResults: [12, 9], goingFirst: true, extraPasses: 1 } }

    // Act
    const result = isEntityWithInitiative(entity)

    // Assert
    expect(result).toBe(true)
  })

  it("is false when passesCompleted is missing", () => {
    // Arrange
    const entity = { initiative: { goingFirst: false } }

    // Act
    const result = isEntityWithInitiative(entity)

    // Assert
    expect(result).toBe(false)
  })
})
