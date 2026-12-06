import { describe, expect, it } from "vitest"

import { EntityWithTextSchema } from "./entityWithText.ts"

describe.concurrent("EntityWithTextSchema", () => {
  it("accepts an Entity with a description and notes", () => {
    // Arrange
    const entity = { description: "A heavy pistol", notes: "Bought from Sam" }

    // Act
    const result = EntityWithTextSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("accepts an Entity with no text", () => {
    // Arrange
    const entity = {}

    // Act
    const result = EntityWithTextSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a non-string description", () => {
    // Arrange
    const entity = { description: 4 }

    // Act
    const result = EntityWithTextSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
