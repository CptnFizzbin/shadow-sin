import { describe, expect, it } from "vitest"

import { EntityWithQuantitySchema } from "./entityWithQuantity.ts"

describe.concurrent("EntityWithQuantitySchema", () => {
  it("accepts a quantity", () => {
    // Arrange
    const entity = { quantity: 10 }

    // Act
    const result = EntityWithQuantitySchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a non-numeric quantity", () => {
    // Arrange
    const entity = { quantity: "10" }

    // Act
    const result = EntityWithQuantitySchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
