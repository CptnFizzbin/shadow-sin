import { describe, expect, it } from "vitest"

import { EntityWithItemsSchema } from "./entityWithItems.ts"

describe.concurrent("EntityWithItemsSchema", () => {
  it("accepts an Item attached to a parent", () => {
    // Arrange
    const entity = { items: { parentId: "00000000-0000-4000-8000-000000000001", childIds: [] }, fixed: true }

    // Act
    const result = EntityWithItemsSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a child id that isn't a UUID", () => {
    // Arrange
    const entity = { items: { parentId: null, childIds: ["scope"] } }

    // Act
    const result = EntityWithItemsSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
