import { describe, expect, it } from "vitest"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { EntityData } from "#data/entities/entityData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"

import { getItemMatrixStats } from "./itemMatrixStats.ts"

const makeItem = (overrides: Partial<ItemData> = {}): ItemData => ({
  kind: EntityKind.item,
  id: crypto.randomUUID() as UUID,
  name: "Item",
  itemType: ItemType.other,
  items: { parentId: null, childIds: [] },
  ...overrides,
})

const statsFor = (item: ItemData, parent?: ItemData) => {
  const getParent = (entity: EntityData) => (entity.id === item.id ? parent : undefined)
  return getItemMatrixStats(item, MatrixNodeFormulas.resolveNode(item, getParent))
}

describe.concurrent("getItemMatrixStats", () => {
  it.each([
    [ItemType.other, undefined, true],
    [ItemType.other, false, false],
    [ItemType.other, {}, true],
    [ItemType.magical, undefined, false],
    [ItemType.magical, false, false],
    [ItemType.magical, {}, true],
  ] as const)("gives a top-level %s item with matrix=%o a Matrix node: %s", (itemType, matrix, hasNode) => {
    // Arrange
    const item = makeItem({ itemType, matrix })

    // Act
    const stats = statsFor(item)

    // Assert
    expect(stats !== undefined).toBe(hasNode)
  })

  it("gives an Attachment that inherits its parent's node no stats of its own", () => {
    // Arrange
    const parent = makeItem()
    const item = makeItem({ items: { parentId: parent.id, childIds: [] } })

    // Act
    const stats = statsFor(item, parent)

    // Assert
    expect(stats).toBeUndefined()
  })

  it("marks the stats an Item sets itself as not defaulted", () => {
    // Arrange
    const item = makeItem({ matrix: { rating: 4, attributes: { response: 3 } } })

    // Act
    const stats = statsFor(item)

    // Assert
    expect(stats?.values).toEqual({ rating: 4, response: 3, system: 4, firewall: 4, signal: 4 })
    expect(stats?.defaulted).toEqual(["system", "firewall", "signal"])
  })

  it("falls back to 1 for every stat when nothing sets a Rating", () => {
    // Arrange
    const item = makeItem()

    // Act
    const stats = statsFor(item)

    // Assert
    expect(stats?.values).toEqual({ rating: 1, response: 1, system: 1, firewall: 1, signal: 1 })
    expect(stats?.defaulted).toEqual(["rating", "response", "system", "firewall", "signal"])
  })
})
