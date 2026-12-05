import { describe, expect, it } from "vitest"

import { isEntityWithEdge } from "./entityWithEdge.ts"

describe.concurrent("isEntityWithEdge", () => {
  it("is true for an Entity with a current Edge", () => {
    // Arrange
    const entity = { edge: { current: 3 } }

    // Act
    const result = isEntityWithEdge(entity)

    // Assert
    expect(result).toBe(true)
  })

  it("is false when edge is missing", () => {
    // Arrange
    const entity = { name: "Fire Spirit" }

    // Act
    const result = isEntityWithEdge(entity)

    // Assert
    expect(result).toBe(false)
  })

  it("is false when current Edge isn't a number", () => {
    // Arrange
    const entity = { edge: { current: "3" } }

    // Act
    const result = isEntityWithEdge(entity)

    // Assert
    expect(result).toBe(false)
  })
})
