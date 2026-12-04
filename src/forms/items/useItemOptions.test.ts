import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"

import { itemDefaults, useItemForm } from "./useItemForm.tsx"
import { initializeOptions, useItemOptions } from "./useItemOptions.ts"

const existingItemId = crypto.randomUUID()

const baseItem: ItemData = {
  kind: EntityKind.item,
  items: { parentId: null, childIds: [] },
  id: existingItemId,
  name: "Test Item",
  itemType: ItemType.other,
}

const newItem: ItemData = {
  ...baseItem,
  id: NullUuid,
}

describe.concurrent("initializeOptions", () => {
  describe("new item (isEditMode = false)", () => {
    it("disables every toggleable option but shows cost and availability by default", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false)

      // Assert
      expect(options.hasRating).toBe(false)
      expect(options.multiple).toBe(false)
      expect(options.isSubItem).toBe(false)
      expect(options.hasEffects).toBe(false)
      expect(options.showCost).toBe(true)
      expect(options.showAvailability).toBe(true)
    })

    it("sets fixed from item.fixed when true", () => {
      // Arrange & Act
      const options = initializeOptions({ ...newItem, fixed: true }, false)

      // Assert
      expect(options.fixed).toBe(true)
    })

    it("sets fixed to false when item.fixed is undefined", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false)

      // Assert
      expect(options.fixed).toBe(false)
    })
  })

  describe("options switched on through defaults", () => {
    it("enables hasRating when defaulted on", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false, { hasRating: true })

      // Assert
      expect(options.hasRating).toBe(true)
    })

    it("enables multiple when defaulted on", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false, { multiple: true })

      // Assert
      expect(options.multiple).toBe(true)
    })

    it("enables isSubItem when defaulted on", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false, { isSubItem: true })

      // Assert
      expect(options.isSubItem).toBe(true)
    })

    it("enables hasEffects when defaulted on", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false, { hasEffects: true })

      // Assert
      expect(options.hasEffects).toBe(true)
    })
  })

  describe("options defaulted off", () => {
    it("still enables an option defaulted off when editing an item that has its value", () => {
      // Arrange
      const item: ItemData = { ...baseItem, rating: 3, quantity: 5, cost: 100 }

      // Act
      const options = initializeOptions(item, true, { hasRating: false, multiple: false, showCost: false })

      // Assert
      expect(options.hasRating).toBe(true)
      expect(options.multiple).toBe(true)
      expect(options.showCost).toBe(true)
    })

    it("keeps an option defaulted off disabled for a new item", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false, { showCost: false, showAvailability: false })

      // Assert
      expect(options.showCost).toBe(false)
      expect(options.showAvailability).toBe(false)
    })
  })

  describe("auto-enabling in edit mode from existing field values", () => {
    it("enables hasRating when editing an item with a non-zero rating", () => {
      // Arrange
      const item: ItemData = { ...baseItem, rating: 3 }

      // Act
      const options = initializeOptions(item, true)

      // Assert
      expect(options.hasRating).toBe(true)
    })

    it("does NOT enable hasRating when editing an item with rating = 0", () => {
      // Arrange
      const item: ItemData = { ...baseItem, rating: 0 }

      // Act
      const options = initializeOptions(item, true)

      // Assert
      expect(options.hasRating).toBe(false)
    })

    it("enables multiple when editing an item with quantity > 1", () => {
      // Arrange
      const item: ItemData = { ...baseItem, quantity: 5 }

      // Act
      const options = initializeOptions(item, true)

      // Assert
      expect(options.multiple).toBe(true)
    })

    it("does NOT enable multiple when editing an item with quantity = 1", () => {
      // Arrange
      const item: ItemData = { ...baseItem, quantity: 1 }

      // Act
      const options = initializeOptions(item, true)

      // Assert
      expect(options.multiple).toBe(false)
    })

    it("enables isSubItem when editing an item that has a parentId", () => {
      // Arrange
      const item: ItemData = { ...baseItem, items: { ...baseItem.items, parentId: crypto.randomUUID() } }

      // Act
      const options = initializeOptions(item, true)

      // Assert
      expect(options.isSubItem).toBe(true)
    })

    it("does NOT enable isSubItem in edit mode when the item has no parent", () => {
      // Arrange
      const item: ItemData = { ...baseItem }

      // Act
      const options = initializeOptions(item, true)

      // Assert
      expect(options.isSubItem).toBe(false)
    })

    it("enables hasEffects when editing an item that has an effects array", () => {
      // Arrange
      const item: ItemData = { ...baseItem, effects: [] }

      // Act
      const options = initializeOptions(item, true)

      // Assert
      expect(options.hasEffects).toBe(true)
    })

    it("does NOT enable hasEffects in edit mode when effects is undefined", () => {
      // Arrange
      const item: ItemData = { ...baseItem }

      // Act
      const options = initializeOptions(item, true)

      // Assert
      expect(options.hasEffects).toBe(false)
    })

    it("does NOT auto-enable options for a new item even when field values are set", () => {
      // Arrange — new item has values pre-filled but should not auto-enable optional options
      const item: ItemData = {
        ...newItem,
        rating: 3,
        quantity: 5,
        items: { ...newItem.items, parentId: crypto.randomUUID() },
        effects: [],
      }

      // Act
      const options = initializeOptions(item, false)

      // Assert
      expect(options.hasRating).toBe(false)
      expect(options.multiple).toBe(false)
      expect(options.isSubItem).toBe(false)
      expect(options.hasEffects).toBe(false)
    })
  })

  describe("showCost", () => {
    it("is true by default for new items", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false)

      // Assert
      expect(options.showCost).toBe(true)
    })

    it("is true by default for existing items", () => {
      // Arrange & Act
      const options = initializeOptions(baseItem, true)

      // Assert
      expect(options.showCost).toBe(true)
    })

    it("is false when defaulted off", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false, { showCost: false })

      // Assert
      expect(options.showCost).toBe(false)
    })

    it("is true when editing an item with a cost even when defaulted off", () => {
      // Arrange & Act
      const options = initializeOptions({ ...baseItem, cost: 250 }, true, { showCost: false })

      // Assert
      expect(options.showCost).toBe(true)
    })
  })

  describe("showAvailability", () => {
    it("is true by default for new items", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false)

      // Assert
      expect(options.showAvailability).toBe(true)
    })

    it("is true by default for existing items", () => {
      // Arrange & Act
      const options = initializeOptions(baseItem, true)

      // Assert
      expect(options.showAvailability).toBe(true)
    })

    it("is false when defaulted off", () => {
      // Arrange & Act
      const options = initializeOptions(newItem, false, { showAvailability: false })

      // Assert
      expect(options.showAvailability).toBe(false)
    })

    it("is true when editing an item with an availability rating even when defaulted off", () => {
      // Arrange
      const item: ItemData = { ...baseItem, availability: { rating: 4 } }

      // Act
      const options = initializeOptions(item, true, { showAvailability: false })

      // Assert
      expect(options.showAvailability).toBe(true)
    })
  })
})

describe("useItemOptions", () => {
  it("starts a required option on and ignores switching it off", () => {
    // Arrange
    const defaultValues: ItemData = { ...itemDefaults, itemType: ItemType.other }
    const { result } = renderHook(() => {
      const form = useItemForm({ defaultValues, onSubmit: () => {} })
      return useItemOptions(form, { isSubItem: false }, new Set(["isSubItem"]))
    })
    const startedOn = result.current[0].isSubItem

    // Act
    act(() => result.current[1]("isSubItem", false))

    // Assert
    expect(startedOn).toBe(true)
    expect(result.current[0].isSubItem).toBe(true)
  })
})
