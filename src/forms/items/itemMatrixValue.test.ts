import { describe, expect, it } from "vitest"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"

import {
  isMatrixPresenceChecked,
  matrixValueForPresence,
  matrixValueForWireless,
  normalizeItemMatrix,
} from "./itemMatrixValue.ts"

const makeItem = (overrides: Partial<ItemData> = {}): ItemData => ({
  kind: EntityKind.item,
  id: crypto.randomUUID() as UUID,
  name: "Item",
  itemType: ItemType.other,
  items: { parentId: null, childIds: [] },
  ...overrides,
})

const attached = { parentId: crypto.randomUUID() as UUID, childIds: [] }

describe.concurrent("isMatrixPresenceChecked", () => {
  it.each([
    [ItemType.other, undefined, true],
    [ItemType.other, false, false],
    [ItemType.other, {}, true],
    [ItemType.other, true, true],
    [ItemType.magical, undefined, false],
    [ItemType.magical, false, false],
    [ItemType.magical, {}, true],
    [ItemType.magical, true, true],
  ] as const)("shows a %s item with matrix=%o as checked: %s", (itemType, matrix, checked) => {
    // Arrange
    const item = makeItem({ itemType, matrix })

    // Act
    const result = isMatrixPresenceChecked(item)

    // Assert
    expect(result).toBe(checked)
  })
})

describe.concurrent("matrixValueForPresence", () => {
  it.each([
    [ItemType.other, true, undefined],
    [ItemType.other, false, false],
    [ItemType.magical, true, true],
    [ItemType.magical, false, undefined],
  ] as const)("stores %s with presence %s as %o", (itemType, hasPresence, expected) => {
    // Arrange
    const item = makeItem({ itemType })

    // Act
    const result = matrixValueForPresence(item, hasPresence)

    // Assert
    expect(result).toEqual(expected)
  })
})

describe.concurrent("normalizeItemMatrix", () => {
  it("leaves out stats saved as 0", () => {
    // Arrange
    const item = makeItem({ matrix: { rating: 3, attributes: { response: 0, system: 4 } } })

    // Act
    const result = normalizeItemMatrix(item)

    // Assert
    expect(result).toEqual({ rating: 3, attributes: { system: 4 } })
  })

  it("drops a node that sets nothing on an Item with one by default", () => {
    // Arrange
    const item = makeItem({ matrix: { rating: 0, attributes: { response: 0 } } })

    // Act
    const result = normalizeItemMatrix(item)

    // Assert
    expect(result).toBeUndefined()
  })

  it("keeps Magical gear's opt-in when its node sets nothing", () => {
    // Arrange
    const item = makeItem({ itemType: ItemType.magical, matrix: { rating: 0 } })

    // Act
    const result = normalizeItemMatrix(item)

    // Assert
    expect(result).toBe(true)
  })

  it("keeps a switched-off wireless antenna", () => {
    // Arrange
    const item = makeItem({ matrix: { rating: 0, wireless: false } })

    // Act
    const result = normalizeItemMatrix(item)

    // Assert
    expect(result).toEqual({ wireless: false })
  })

  it("leaves an attachment to inherit its parent's node", () => {
    // Arrange
    const item = makeItem({ items: attached, matrix: { rating: 2 } })

    // Act
    const result = normalizeItemMatrix(item)

    // Assert
    expect(result).toBeUndefined()
  })

  it.each([true, "inherit"] as const)("leaves matrix: %o alone", (matrix) => {
    // Arrange
    const item = makeItem({ matrix })

    // Act
    const result = normalizeItemMatrix(item)

    // Assert
    expect(result).toBe(matrix)
  })

  it("leaves matrix: false alone", () => {
    // Arrange
    const item = makeItem({ matrix: false })

    // Act
    const result = normalizeItemMatrix(item)

    // Assert
    expect(result).toBe(false)
  })
})

describe.concurrent("matrixValueForWireless", () => {
  it("stores a switched-off antenna alongside the node's other parts", () => {
    // Arrange
    const item = makeItem({ matrix: { rating: 3 } })

    // Act
    const result = matrixValueForWireless(item, false)

    // Assert
    expect(result).toEqual({ rating: 3, wireless: false })
  })

  it("drops the setting when the antenna is switched back on", () => {
    // Arrange
    const item = makeItem({ matrix: { rating: 3, wireless: false } })

    // Act
    const result = matrixValueForWireless(item, true)

    // Assert
    expect(result).toEqual({ rating: 3 })
  })

  it("stores a switched-on antenna for a type whose default node has it off", () => {
    // Arrange
    const credstick = makeItem({ itemType: ItemType.credstick })

    // Act
    const result = matrixValueForWireless(credstick, true)

    // Assert
    expect(result).toEqual({ wireless: true })
  })

  it("drops the setting when an antenna goes back to its type's off default", () => {
    // Arrange
    const credstick = makeItem({ itemType: ItemType.credstick, matrix: { wireless: true } })

    // Act
    const result = matrixValueForWireless(credstick, false)

    // Assert
    expect(result).toEqual({})
  })

  it("gives an Item on its type's default a node that sets only the antenna", () => {
    // Arrange
    const item = makeItem()

    // Act
    const result = matrixValueForWireless(item, false)

    // Assert
    expect(result).toEqual({ wireless: false })
  })
})
