import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"

import { EntityWithAttrsSchema } from "./entityWithAttrs.ts"

describe.concurrent("EntityWithAttrsSchema", () => {
  it("accepts some attribute ratings", () => {
    // Arrange
    const entity = { attributes: { [AttributeKey.body]: 3 } }

    // Act
    const result = EntityWithAttrsSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects an unknown attribute", () => {
    // Arrange
    const entity = { attributes: { luck: 3 } }

    // Act
    const result = EntityWithAttrsSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
