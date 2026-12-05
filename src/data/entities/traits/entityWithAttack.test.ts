import { describe, expect, it } from "vitest"

import { EntityWithAttackSchema } from "./entityWithAttack.ts"

describe.concurrent("EntityWithAttackSchema", () => {
  it("accepts an attack with damage type and AP", () => {
    // Arrange
    const entity = { dmg: "5P", dmgType: "physical", ap: -1 }

    // Act
    const result = EntityWithAttackSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects an unknown damage type", () => {
    // Arrange
    const entity = { dmg: "5P", dmgType: "fire" }

    // Act
    const result = EntityWithAttackSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
