import { describe, expect, it } from "vitest"

import { MetatypeType } from "#data/biology/metatypeData.ts"
import { AwakeningType } from "#data/magic/awakeningType.ts"

import { isEntityWithBiology } from "./entityWithBiology.ts"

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
