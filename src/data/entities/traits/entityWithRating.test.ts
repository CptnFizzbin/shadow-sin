import { describe, expect, it } from "vitest"

import { EntityWithRatingSchema } from "./entityWithRating.ts"

describe.concurrent("EntityWithRatingSchema", () => {
  it("accepts a Rating", () => {
    // Arrange
    const entity = { rating: 4 }

    // Act
    const result = EntityWithRatingSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a missing Rating", () => {
    // Arrange
    const entity = {}

    // Act
    const result = EntityWithRatingSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
