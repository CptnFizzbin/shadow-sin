import { describe, expect, it } from "vitest"

import { EntityWithPriceSchema } from "./entityWithPrice.ts"

describe.concurrent("EntityWithPriceSchema", () => {
  it("accepts a cost and availability", () => {
    // Arrange
    const entity = { cost: 500, availability: { rating: 6, restricted: true } }

    // Act
    const result = EntityWithPriceSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects availability without a rating", () => {
    // Arrange
    const entity = { availability: { forbidden: true } }

    // Act
    const result = EntityWithPriceSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
