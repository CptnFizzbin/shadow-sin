import { describe, expect, it } from "vitest"

import { EntityWithSourceSchema } from "./entityWithSource.ts"

describe.concurrent("EntityWithSourceSchema", () => {
  it("accepts a rulebook citation", () => {
    // Arrange
    const entity = { source: { book: "SR4A", page: 12 } }

    // Act
    const result = EntityWithSourceSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a page below 1", () => {
    // Arrange
    const entity = { source: { book: "SR4A", page: 0 } }

    // Act
    const result = EntityWithSourceSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
