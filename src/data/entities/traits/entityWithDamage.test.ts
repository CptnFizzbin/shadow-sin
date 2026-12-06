import { describe, expect, it } from "vitest"
import type { z } from "zod"

import { DamageTrackKey } from "#data/entities/damageTrackKey.ts"

import type { EntityWithDamage } from "./entityWithDamage.ts"
import { entityWithDamageSchema, isEntityWithDamage } from "./entityWithDamage.ts"

describe.concurrent("entityWithDamageSchema", () => {
  it("accepts damage on each of its tracks", () => {
    // Arrange
    const schema = entityWithDamageSchema([DamageTrackKey.physical, DamageTrackKey.stun]) satisfies
      z.ZodType<EntityWithDamage<DamageTrackKey.physical | DamageTrackKey.stun>>

    // Act
    const result = schema.safeParse({ damage: { physical: 2, stun: 0 } })

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects damage missing one of its tracks", () => {
    // Arrange
    const schema = entityWithDamageSchema([DamageTrackKey.physical, DamageTrackKey.stun])

    // Act
    const result = schema.safeParse({ damage: { physical: 2 } })

    // Assert
    expect(result.success).toBe(false)
  })

  it("rejects a negative number of damage boxes", () => {
    // Arrange
    const schema = entityWithDamageSchema([DamageTrackKey.matrix])

    // Act
    const result = schema.safeParse({ damage: { matrix: -1 } })

    // Assert
    expect(result.success).toBe(false)
  })

  it("drops tracks the type doesn't have", () => {
    // Arrange
    const schema = entityWithDamageSchema([DamageTrackKey.matrix])

    // Act
    const result = schema.parse({ damage: { matrix: 1, physical: 3 } })

    // Assert
    expect(result).toEqual({ damage: { matrix: 1 } })
  })
})

describe.concurrent("isEntityWithDamage", () => {
  it("is true for an Entity with only some of the damage tracks", () => {
    // Arrange
    const entity = { damage: { physical: 1 } }

    // Act
    const result = isEntityWithDamage(entity)

    // Assert
    expect(result).toBe(true)
  })

  it("is false when damage is missing", () => {
    // Arrange
    const entity = { name: "Ares Predator" }

    // Act
    const result = isEntityWithDamage(entity)

    // Assert
    expect(result).toBe(false)
  })
})
