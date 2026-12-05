import { describe, expect, it } from "vitest"

import { EntityWithChargesSchema } from "./entityWithCharges.ts"

describe.concurrent("EntityWithChargesSchema", () => {
  it("accepts labelled charges", () => {
    // Arrange
    const entity = { charges: { max: 3, used: 1, label: "Boosts" } }

    // Act
    const result = EntityWithChargesSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a negative number of used charges", () => {
    // Arrange
    const entity = { charges: { max: 3, used: -1 } }

    // Act
    const result = EntityWithChargesSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
