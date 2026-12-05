import { describe, expect, it } from "vitest"

import { EntityWithEffectsSchema } from "./entityWithEffects.ts"

describe.concurrent("EntityWithEffectsSchema", () => {
  it("accepts an Entity with no effects", () => {
    // Arrange
    const entity = {}

    // Act
    const result = EntityWithEffectsSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects effects that aren't a list", () => {
    // Arrange
    const entity = { effects: "none" }

    // Act
    const result = EntityWithEffectsSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
