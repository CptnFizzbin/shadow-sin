import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"

import { EntityWithQualitiesSchema } from "./entityWithQualities.ts"

describe.concurrent("EntityWithQualitiesSchema", () => {
  it("accepts a Quality", () => {
    // Arrange
    const entity = { qualities: [{ kind: EntityKind.quality, id: "00000000-0000-4000-8000-000000000001", name: "Lucky", polarity: "positive" }] }

    // Act
    const result = EntityWithQualitiesSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a Quality without a polarity", () => {
    // Arrange
    const entity = { qualities: [{ kind: EntityKind.quality, id: "00000000-0000-4000-8000-000000000001", name: "Lucky" }] }

    // Act
    const result = EntityWithQualitiesSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
