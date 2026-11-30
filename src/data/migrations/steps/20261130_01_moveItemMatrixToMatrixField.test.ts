import { describe, expect, it } from "vitest"

import migration from "./20261130_01_moveItemMatrixToMatrixField.ts"

const topLevel = { parentId: null, childIds: [] }
const attachedTo = (parentId: string) => ({ parentId, childIds: [] })

const migrateItem = (item: Record<string, unknown>) => {
  const result = migration.up({ _data_: { items: { a: item } } })
  return result._data_?.items?.a
}

describe.concurrent("20261130_01_moveItemMatrixToMatrixField", () => {
  it("turns matrixDisabled: true into matrix: false", () => {
    // Arrange
    const item = { itemType: "weapon", items: topLevel, matrixDisabled: true }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({ itemType: "weapon", items: topLevel, matrix: false })
  })

  it("drops matrixDisabled: false on an Item that has a node by default", () => {
    // Arrange
    const item = { itemType: "weapon", items: topLevel, matrixDisabled: false }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({ itemType: "weapon", items: topLevel })
  })

  it("keeps Magical gear's opt-in as matrix: {}", () => {
    // Arrange
    const item = { itemType: "magical", items: topLevel, matrixDisabled: false }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({ itemType: "magical", items: topLevel, matrix: {} })
  })

  it("moves a Device's stats into matrix, leaving out 0s", () => {
    // Arrange
    const item = {
      itemType: "device",
      items: topLevel,
      deviceRating: 4,
      response: 3,
      system: 0,
      firewall: 2,
      signal: 5,
      dataProcessing: 1,
    }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({
      itemType: "device",
      items: topLevel,
      dataProcessing: 1,
      matrix: { rating: 4, attributes: { response: 3, firewall: 2, signal: 5 } },
    })
  })

  it("leaves no matrix on a Device whose stats are all 0", () => {
    // Arrange
    const item = { itemType: "device", items: topLevel, deviceRating: 0, response: 0, system: 0, firewall: 0, signal: 0 }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({ itemType: "device", items: topLevel })
  })

  it("keeps an attached Device's stats but has it inherit its parent's node", () => {
    // Arrange
    const item = { itemType: "device", items: attachedTo("b"), deviceRating: 2, matrixDisabled: true }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({ itemType: "device", items: attachedTo("b"), matrix: { rating: 2, inherit: true } })
  })

  it("drops matrixDisabled on an attachment with no Device stats", () => {
    // Arrange
    const item = { itemType: "weapon", items: attachedTo("b"), matrixDisabled: true }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({ itemType: "weapon", items: attachedTo("b") })
  })

  it("leaves an already-migrated Item unchanged", () => {
    // Arrange
    const item = { itemType: "device", items: topLevel, matrix: { rating: 3 } }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual(item)
  })

  it("does nothing for a Runner with no Items", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })
})
