import { describe, expect, it } from "vitest"

import { MetatypeType } from "#data/biology/metatypeData.ts"
import { AwakeningType } from "#data/magic/awakeningType.ts"

import { EntityWithBiologySchema, isEntityWithBiology } from "./entityWithBiology.ts"

describe.concurrent("isEntityWithBiology", () => {
  it("is true for an Entity with a Metatype and Awakening, whatever its kind", () => {
    // Arrange
    const entity = {
      kind: "spirit",
      biology: { metatype: MetatypeType.Ork, awakening: AwakeningType.Adept, gender: null, age: null, weight: null, height: null },
    }

    // Act
    const result = isEntityWithBiology(entity)

    // Assert
    expect(result).toBe(true)
  })

  it("is false when biology is missing", () => {
    // Arrange
    const entity = { name: "Ares Predator" }

    // Act
    const result = isEntityWithBiology(entity)

    // Assert
    expect(result).toBe(false)
  })

  it("is false for an unknown Metatype", () => {
    // Arrange
    const entity = { biology: { metatype: "Dragon-ish", awakening: AwakeningType.None } }

    // Act
    const result = isEntityWithBiology(entity)

    // Assert
    expect(result).toBe(false)
  })
})

describe.concurrent("EntityWithBiologySchema", () => {
  it("accepts a biology with every physical detail left blank", () => {
    // Arrange
    const entity = {
      biology: { metatype: MetatypeType.Human, awakening: AwakeningType.None, gender: null, age: null, weight: null, height: null },
    }

    // Act
    const result = EntityWithBiologySchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a biology missing its physical details, which the guard allows", () => {
    // Arrange
    const entity = { biology: { metatype: MetatypeType.Human, awakening: AwakeningType.None } }

    // Act
    const result = EntityWithBiologySchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
    expect(isEntityWithBiology(entity)).toBe(true)
  })
})
