import { describe, expect, it } from "vitest"
import type { z } from "zod"

import { EntityKind } from "#data/entities/entityKind.ts"

import type { EntityOf } from "./entityOf.ts"
import { entityOfSchema } from "./entityOf.ts"

describe.concurrent("entityOfSchema", () => {
  it("accepts an Entity of its kind", () => {
    // Arrange
    const schema = entityOfSchema(EntityKind.spell) satisfies z.ZodType<EntityOf<EntityKind.spell>>
    const entity = { kind: EntityKind.spell, id: crypto.randomUUID(), name: "Stunbolt" }

    // Act
    const result = schema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects an Entity of another kind", () => {
    // Arrange
    const schema = entityOfSchema(EntityKind.spell)
    const entity = { kind: EntityKind.spirit, id: crypto.randomUUID(), name: "Stunbolt" }

    // Act
    const result = schema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })

  it("rejects an id that isn't a UUID", () => {
    // Arrange
    const schema = entityOfSchema(EntityKind.spell)
    const entity = { kind: EntityKind.spell, id: "stunbolt", name: "Stunbolt" }

    // Act
    const result = schema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
