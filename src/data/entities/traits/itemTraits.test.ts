import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import { CarryOnlyStateSchema, ItemState } from "#data/items/itemState.ts"

import { itemTraitsSchema } from "./itemTraits.ts"

const baseItem = {
  kind: EntityKind.item,
  id: "00000000-0000-4000-8000-000000000001",
  name: "Credstick",
  items: { parentId: null, childIds: [] },
}

describe.concurrent("itemTraitsSchema", () => {
  it("accepts an Item with only its required traits", () => {
    // Arrange
    const schema = itemTraitsSchema(CarryOnlyStateSchema)

    // Act
    const result = schema.safeParse(baseItem)

    // Assert
    expect(result.success).toBe(true)
  })

  it("keeps every Item trait's fields", () => {
    // Arrange
    const schema = itemTraitsSchema(CarryOnlyStateSchema)
    const item = {
      ...baseItem,
      description: "Gold-rated",
      notes: "Keep for emergencies",
      source: { book: "SR4A", page: 12 },
      effects: [],
      matrix: false,
      fixed: false,
      cost: 100,
      availability: { rating: 2 },
      licenseId: null,
      quantity: 1,
      charges: { max: 2, used: 0 },
      state: ItemState.stashed,
      rating: 3,
    }

    // Act
    const result = schema.parse(item)

    // Assert
    expect(result).toEqual(item)
  })

  it("rejects a state the Item's type doesn't allow", () => {
    // Arrange
    const schema = itemTraitsSchema(CarryOnlyStateSchema)

    // Act
    const result = schema.safeParse({ ...baseItem, state: ItemState.equipped })

    // Assert
    expect(result.success).toBe(false)
  })

  it("rejects an Entity of another kind", () => {
    // Arrange
    const schema = itemTraitsSchema(CarryOnlyStateSchema)

    // Act
    const result = schema.safeParse({ ...baseItem, kind: EntityKind.spell })

    // Assert
    expect(result.success).toBe(false)
  })
})
