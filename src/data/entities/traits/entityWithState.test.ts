import { describe, expect, it } from "vitest"
import type { z } from "zod"

import type { CarryOnlyState } from "#data/items/itemState.ts"
import { CarryOnlyStateSchema, ItemState } from "#data/items/itemState.ts"

import type { EntityWithState } from "./entityWithState.ts"
import { entityWithStateSchema } from "./entityWithState.ts"

describe.concurrent("entityWithStateSchema", () => {
  it("accepts a state the type allows", () => {
    // Arrange
    const schema = entityWithStateSchema(CarryOnlyStateSchema) satisfies z.ZodType<EntityWithState<CarryOnlyState>>

    // Act
    const result = schema.safeParse({ state: ItemState.stashed })

    // Assert
    expect(result.success).toBe(true)
  })

  it("accepts an Item with no state", () => {
    // Arrange
    const schema = entityWithStateSchema(CarryOnlyStateSchema)

    // Act
    const result = schema.safeParse({})

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a state the type doesn't allow", () => {
    // Arrange
    const schema = entityWithStateSchema(CarryOnlyStateSchema)

    // Act
    const result = schema.safeParse({ state: ItemState.equipped })

    // Assert
    expect(result.success).toBe(false)
  })
})
