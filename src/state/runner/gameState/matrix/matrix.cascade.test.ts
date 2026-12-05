import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { AccessLevel } from "#data/matrix/accessLevel.ts"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import { NodeType } from "#data/matrix/nodeType.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { removeItem, setItem } from "#state/runner/items/items.actions.ts"
import { runnerRootReducer } from "#state/runner/runnerStore.reducer.ts"

const knownNode: KnownNode = {
  kind: EntityKind.matrixNode,
  id: "node-1",
  name: "Corp Host",
  attributes: {},
  nodeType: NodeType.general,
  accessLevel: AccessLevel.user,
}

const makeDevice = (id: string, overrides: Partial<ItemData> = {}): ItemData => ({
  kind: EntityKind.item,
  id,
  name: `Item ${id}`,
  itemType: ItemType.device,
  items: { parentId: null, childIds: [] },
  ...overrides,
})

const runnerWith = (items: ItemData[]): RunnerData => runnerDataFactory({ afterBuild: (data) => {
  data._data_.items = Object.fromEntries(items.map((item) => [item.id, item]))
  data.gameState.matrix = {
    knownNodes: [knownNode],
    activePrograms: [
      { sourceId: "program", nodeId: "commlink:matrix" },
      { sourceId: "program", nodeId: "node-1" },
    ],
  }
} })

describe.concurrent("runnerRootReducer Running Program cascade", () => {
  it("stops Programs running on an Item's node when the Item is removed", () => {
    // Arrange
    const runner = runnerWith([makeDevice("commlink"), makeDevice("program")])

    // Act
    const next = runnerRootReducer(runner, removeItem({ id: "commlink" }))

    // Assert
    expect(next.gameState.matrix.activePrograms).toEqual([{ sourceId: "program", nodeId: "node-1" }])
  })

  it("stops Programs running on an Item's node when the Item switches its Matrix presence off", () => {
    // Arrange
    const commlink = makeDevice("commlink")
    const runner = runnerWith([commlink, makeDevice("program")])

    // Act
    const next = runnerRootReducer(runner, setItem({ ...commlink, matrix: false }))

    // Assert
    expect(next.gameState.matrix.activePrograms).toEqual([{ sourceId: "program", nodeId: "node-1" }])
  })

  it("stops every running copy of a Program when the Program is removed", () => {
    // Arrange
    const runner = runnerWith([makeDevice("commlink"), makeDevice("program")])

    // Act
    const next = runnerRootReducer(runner, removeItem({ id: "program" }))

    // Assert
    expect(next.gameState.matrix.activePrograms).toEqual([])
  })

  it("keeps Programs whose nodes still exist", () => {
    // Arrange
    const commlink = makeDevice("commlink")
    const runner = runnerWith([commlink, makeDevice("program")])

    // Act
    const next = runnerRootReducer(runner, setItem({ ...commlink, name: "Renamed" }))

    // Assert
    expect(next.gameState.matrix).toBe(runner.gameState.matrix)
  })
})

describe.concurrent("runnerRootReducer Active Commlink cascade", () => {
  const runnerWithSlot = (items: ItemData[], activeCommlinkId: string): RunnerData => {
    const runner = runnerWith(items)
    return { ...runner, gameState: { matrix: { ...runner.gameState.matrix, activeCommlinkId } } }
  }

  it("empties the slot when its Item is removed", () => {
    // Arrange
    const runner = runnerWithSlot([makeDevice("commlink")], "commlink")

    // Act
    const next = runnerRootReducer(runner, removeItem({ id: "commlink" }))

    // Assert
    expect(next.gameState.matrix).not.toHaveProperty("activeCommlinkId")
  })

  it("keeps the slot when another Item is removed", () => {
    // Arrange
    const runner = runnerWithSlot([makeDevice("commlink"), makeDevice("spare")], "commlink")

    // Act
    const next = runnerRootReducer(runner, removeItem({ id: "spare" }))

    // Assert
    expect(next.gameState.matrix.activeCommlinkId).toBe("commlink")
  })
})
