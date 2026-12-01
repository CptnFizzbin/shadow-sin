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

  it("keeps Magical gear's opt-in as matrix: true", () => {
    // Arrange
    const item = { itemType: "magical", items: topLevel, matrixDisabled: false }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({ itemType: "magical", items: topLevel, matrix: true })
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

  it("drops an attached Device's stats so it inherits its parent's node", () => {
    // Arrange
    const item = { itemType: "device", items: attachedTo("b"), deviceRating: 2, matrixDisabled: true }

    // Act
    const result = migrateItem(item)

    // Assert
    expect(result).toEqual({ itemType: "device", items: attachedTo("b") })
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

  describe.concurrent("wireless", () => {
    it.each([
      [{ enabled: true }, true],
      [{ enabled: false }, false],
      [{}, false],
      [{ enabled: true, removed: true }, "removed"],
    ] as const)("moves wireless %o onto a top-level Item's node as %o", (wireless, expected) => {
      // Arrange
      const item = { itemType: "weapon", items: topLevel, wireless }

      // Act
      const result = migrateItem(item)

      // Assert
      expect(result).toEqual({ itemType: "weapon", items: topLevel, matrix: { wireless: expected } })
    })

    it("adds wireless alongside a Device's stats", () => {
      // Arrange
      const item = { itemType: "device", items: topLevel, deviceRating: 3, wireless: { enabled: false } }

      // Act
      const result = migrateItem(item)

      // Assert
      expect(result).toEqual({ itemType: "device", items: topLevel, matrix: { rating: 3, wireless: false } })
    })

    it("replaces matrix: true with a node that sets wireless", () => {
      // Arrange
      const item = { itemType: "magical", items: topLevel, matrixDisabled: false, wireless: { removed: true } }

      // Act
      const result = migrateItem(item)

      // Assert
      expect(result).toEqual({ itemType: "magical", items: topLevel, matrix: { wireless: "removed" } })
    })

    it.each([
      ["with its node removed", { itemType: "weapon", items: topLevel, matrixDisabled: true }, { matrix: false }],
      ["attached to another Item", { itemType: "weapon", items: attachedTo("b") }, {}],
      ["whose type has no node by default", { itemType: "program", items: topLevel }, {}],
      ["set to inherit", { itemType: "weapon", items: attachedTo("b"), matrix: "inherit" }, { matrix: "inherit" }],
    ] as const)("drops wireless on an Item %s", (_, item, expectedMatrix) => {
      // Arrange
      const withWireless = { ...item, wireless: { enabled: false } }

      // Act
      const result = migrateItem(withWireless)

      // Assert
      expect(result).toEqual({ itemType: item.itemType, items: item.items, ...expectedMatrix })
    })

    it("leaves an Item whose wireless already moved unchanged", () => {
      // Arrange
      const item = { itemType: "weapon", items: topLevel, matrix: { wireless: false } }

      // Act
      const result = migrateItem(item)

      // Assert
      expect(result).toEqual(item)
    })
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
