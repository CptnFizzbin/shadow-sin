import { describe, expect, it } from "vitest"

import { EntityWithServicesSchema } from "./entityWithServices.ts"

describe.concurrent("EntityWithServicesSchema", () => {
  it("accepts services owed by a bound Spirit", () => {
    // Arrange
    const entity = { services: { max: 4, used: 1 }, bound: true }

    // Act
    const result = EntityWithServicesSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects missing services", () => {
    // Arrange
    const entity = { bound: false }

    // Act
    const result = EntityWithServicesSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
