import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { AccessLevel } from "#data/matrix/accessLevel.ts"
import type { ActiveProgram } from "#data/matrix/activeProgram.ts"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import { NodeType } from "#data/matrix/nodeType.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"

import { MatrixSelectors } from "./matrix.selector.ts"

const stateFor = (runner: RunnerData) => ({ runner })

const node: KnownNode = {
  kind: EntityKind.matrixNode,
  id: "node-1",
  name: "Renraku Arcology",
  attributes: { system: 4 },
  nodeType: NodeType.general,
  accessLevel: AccessLevel.public,
}

describe("MatrixSelectors", () => {
  it("selects known nodes and active programs", () => {
    // Arrange
    const sheet = runnerDataFactory({ afterBuild: (data) => {
      data.gameState.matrix = {
        knownNodes: [node],
        activePrograms: [{ sourceId: "program-1", nodeId: "node-1" }],
      }
    } })

    // Act / Assert
    expect(MatrixSelectors.selectKnownNodes(stateFor(sheet))).toEqual([node])
    expect(MatrixSelectors.selectActivePrograms(stateFor(sheet))).toEqual([{ sourceId: "program-1", nodeId: "node-1" }])
  })

  it("selects the active node id and resolved node", () => {
    // Arrange
    const sheet = runnerDataFactory({ afterBuild: (data) => {
      data.gameState.matrix = { knownNodes: [node], activeNodeId: "node-1", activePrograms: [] }
    } })

    // Act / Assert
    expect(MatrixSelectors.selectActiveNodeId(stateFor(sheet))).toBe("node-1")
    expect(MatrixSelectors.selectActiveNode(stateFor(sheet))).toEqual(node)
  })

  it("returns undefined for the active node when nothing is active", () => {
    // Arrange
    const sheet = runnerDataFactory({ afterBuild: (data) => {
      data.gameState.matrix = { knownNodes: [node], activePrograms: [] }
    } })

    // Act / Assert
    expect(MatrixSelectors.selectActiveNodeId(stateFor(sheet))).toBeUndefined()
    expect(MatrixSelectors.selectActiveNode(stateFor(sheet))).toBeUndefined()
  })
})

describe.concurrent("MatrixSelectors.selectItemNode", () => {
  const makeItem = (id: string, parentId: string | null, overrides: Partial<ItemData> = {}): ItemData => ({
    kind: EntityKind.item,
    id,
    name: `Item ${id}`,
    itemType: ItemType.device,
    items: { parentId, childIds: [] },
    ...overrides,
  })

  it("resolves an attached Item to its parent's node", () => {
    // Arrange
    const commlink = makeItem("commlink", null, { rating: 3 })
    const accessory = makeItem("accessory", "commlink")
    const items = { [commlink.id]: commlink, [accessory.id]: accessory }

    // Act
    const resolved = MatrixSelectors.selectItemNode({ items }, { itemId: accessory.id })

    // Assert
    expect(resolved?.id).toBe("commlink:matrix")
  })

  it("returns the same node object while the items are unchanged", () => {
    // Arrange
    const commlink = makeItem("commlink", null)
    const items = { [commlink.id]: commlink }

    // Act
    const first = MatrixSelectors.selectItemNode({ items }, { itemId: commlink.id })
    const second = MatrixSelectors.selectItemNode({ items }, { itemId: commlink.id })

    // Assert
    expect(second).toBe(first)
  })

  it("returns null for an unknown item", () => {
    // Arrange
    const items = {}

    // Act
    const resolved = MatrixSelectors.selectItemNode({ items }, { itemId: "missing" })

    // Assert
    expect(resolved).toBeNull()
  })
})

const makeDevice = (id: string, parentId: string | null, overrides: Partial<ItemData> = {}): ItemData => ({
  kind: EntityKind.item,
  id,
  name: `Item ${id}`,
  itemType: ItemType.device,
  items: { parentId, childIds: [] },
  ...overrides,
})

const nodesState = (knownNodes: KnownNode[], items: ItemData[]) => ({
  runner: runnerDataFactory({ afterBuild: (data) => {
    data.gameState.matrix = { knownNodes, activePrograms: [] }
  } }),
  items: Object.fromEntries(items.map((item) => [item.id, item])),
})

describe.concurrent("MatrixSelectors.selectAllNodes", () => {
  it("lists the Known Nodes, then each node the Runner's Items present", () => {
    // Arrange
    const state = nodesState([node], [makeDevice("commlink", null)])

    // Act
    const nodes = MatrixSelectors.selectAllNodes(state)

    // Assert
    expect(nodes.map(({ id }) => id)).toEqual(["node-1", "commlink:matrix"])
  })

  it("lists an inherited node once, under the ancestor presenting it", () => {
    // Arrange
    const state = nodesState([], [makeDevice("commlink", null), makeDevice("accessory", "commlink")])

    // Act
    const nodes = MatrixSelectors.selectAllNodes(state)

    // Assert
    expect(nodes.map(({ id }) => id)).toEqual(["commlink:matrix"])
  })

  it("leaves out Items with no node", () => {
    // Arrange
    const state = nodesState([], [
      makeDevice("offline", null, { matrix: false }),
      makeDevice("focus", null, { itemType: ItemType.magical }),
    ])

    // Act
    const nodes = MatrixSelectors.selectAllNodes(state)

    // Assert
    expect(nodes).toEqual([])
  })
})

describe.concurrent("MatrixSelectors.selectNodeById", () => {
  it("finds a Known Node by its own id", () => {
    // Arrange
    const state = nodesState([node], [makeDevice("commlink", null)])

    // Act
    const found = MatrixSelectors.selectNodeById(state, { nodeId: "node-1" })

    // Assert
    expect(found).toEqual(node)
  })

  it("finds a node an Item presents by its derived id", () => {
    // Arrange
    const state = nodesState([node], [makeDevice("commlink", null, { name: "Commlink" })])

    // Act
    const found = MatrixSelectors.selectNodeById(state, { nodeId: "commlink:matrix" })

    // Assert
    expect(found?.name).toBe("Commlink")
  })

  it("returns undefined for an id no node has", () => {
    // Arrange
    const state = nodesState([node], [])

    // Act
    const found = MatrixSelectors.selectNodeById(state, { nodeId: "missing" })

    // Assert
    expect(found).toBeUndefined()
  })
})

describe.concurrent("MatrixSelectors.selectAgentHostedAttributes", () => {
  const hostNode: KnownNode = {
    kind: EntityKind.matrixNode,
    id: "host-node",
    name: "Ares Sales Node",
    attributes: { system: 4, firewall: 4, response: 5, signal: 3 },
    nodeType: NodeType.general,
    accessLevel: AccessLevel.user,
  }

  const hostedState = (activePrograms: ActiveProgram[], items: ItemData[] = []) => ({
    runner: runnerDataFactory({ afterBuild: (data) => {
      data.gameState.matrix = { knownNodes: [hostNode], activePrograms }
    } }),
    items: Object.fromEntries(items.map((item) => [item.id, item])),
  })

  it("reads Response and Signal from the Known Node the Agent is Running on", () => {
    // Arrange
    const state = hostedState([{ sourceId: "agent", nodeId: "host-node" }])

    // Act
    const attributes = MatrixSelectors.selectAgentHostedAttributes(state, { itemId: "agent" })

    // Assert
    expect(attributes).toEqual({ response: 5, signal: 3 })
  })

  it("reads Response and Signal from a node one of the Runner's Items presents", () => {
    // Arrange
    const commlink = makeDevice("commlink", null, { rating: 4 })
    const state = hostedState([{ sourceId: "agent", nodeId: "commlink:matrix" }], [commlink])

    // Act
    const attributes = MatrixSelectors.selectAgentHostedAttributes(state, { itemId: "agent" })

    // Assert
    expect(attributes).toEqual({ response: 4, signal: 4 })
  })

  it("is 0 Response and 0 Signal when the Agent isn't Running anywhere", () => {
    // Arrange
    const state = hostedState([{ sourceId: "other-program", nodeId: "host-node" }])

    // Act
    const attributes = MatrixSelectors.selectAgentHostedAttributes(state, { itemId: "agent" })

    // Assert
    expect(attributes).toEqual({ response: 0, signal: 0 })
  })
})
