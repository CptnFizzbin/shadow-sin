import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import { AccessLevel } from "#data/matrix/accessLevel.ts"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import { NodeType } from "#data/matrix/nodeType.ts"

import {
  addKnownNode,
  clearActiveCommlink,
  clearActiveNode,
  clearMatrixSession,
  removeKnownNode,
  setActiveCommlink,
  setActiveNode,
  startActiveProgram,
  stopActiveProgram,
  updateKnownNode,
} from "./matrix.actions.ts"
import { matrixReducer } from "./matrix.state.ts"

const makeNode = (overrides: Partial<KnownNode> = {}): KnownNode => ({
  kind: EntityKind.matrixNode,
  id: "node-1",
  name: "Renraku Arcology",
  attributes: { system: 4, firewall: 5, response: 3, signal: 6 },
  nodeType: NodeType.general,
  accessLevel: AccessLevel.public,
  ...overrides,
})

describe.concurrent("addKnownNode", () => {
  it("appends the node with a freshly generated id", () => {
    // Arrange
    const state = matrixReducer(undefined, { type: "@@INIT" })

    // Act
    const next = matrixReducer(state, addKnownNode(makeNode({ id: "placeholder" })))

    // Assert
    expect(next.knownNodes).toHaveLength(1)
    expect(next.knownNodes[0].id).not.toBe("placeholder")
    expect(next.knownNodes[0].name).toBe("Renraku Arcology")
  })
})

describe.concurrent("updateKnownNode", () => {
  it("replaces the matching node in place", () => {
    // Arrange
    const node = makeNode()
    const state = matrixReducer(undefined, addKnownNode(node))
    const [{ id }] = state.knownNodes

    // Act
    const next = matrixReducer(state, updateKnownNode({ ...node, id, name: "Renraku Tsurugi" }))

    // Assert
    expect(next.knownNodes).toHaveLength(1)
    expect(next.knownNodes[0].name).toBe("Renraku Tsurugi")
  })
})

describe.concurrent("removeKnownNode", () => {
  it("removes the node", () => {
    // Arrange
    const state = matrixReducer(undefined, addKnownNode(makeNode()))
    const [{ id }] = state.knownNodes

    // Act
    const next = matrixReducer(state, removeKnownNode(id))

    // Assert
    expect(next.knownNodes).toHaveLength(0)
  })

  it("clears activeNodeId when the removed node was active", () => {
    // Arrange
    let state = matrixReducer(undefined, addKnownNode(makeNode()))
    const [{ id }] = state.knownNodes
    state = matrixReducer(state, setActiveNode(id))

    // Act
    const next = matrixReducer(state, removeKnownNode(id))

    // Assert — no auto-promotion of another node, per #440
    expect(next.activeNodeId).toBeUndefined()
  })

  it("leaves activeNodeId untouched when a different node is removed", () => {
    // Arrange
    let state = matrixReducer(undefined, addKnownNode(makeNode({ id: "placeholder-a", name: "Node A" })))
    const [{ id: activeId }] = state.knownNodes
    state = matrixReducer(state, setActiveNode(activeId))
    state = matrixReducer(state, addKnownNode(makeNode({ id: "placeholder-b", name: "Node B" })))
    const otherId = state.knownNodes.find((node) => node.id !== activeId)!.id

    // Act
    const next = matrixReducer(state, removeKnownNode(otherId))

    // Assert
    expect(next.activeNodeId).toBe(activeId)
  })

  it("cascades to remove ActivePrograms hosted on the deleted node", () => {
    // Arrange
    let state = matrixReducer(undefined, addKnownNode(makeNode()))
    const [{ id: nodeId }] = state.knownNodes
    state = matrixReducer(state, startActiveProgram({ sourceId: "program-1", nodeId }))

    // Act
    const next = matrixReducer(state, removeKnownNode(nodeId))

    // Assert
    expect(next.activePrograms).toHaveLength(0)
  })
})

describe.concurrent("setActiveCommlink / clearActiveCommlink", () => {
  it("fills and empties the Active Commlink slot", () => {
    // Arrange
    const state = matrixReducer(undefined, { type: "@@INIT" })

    // Act
    const filled = matrixReducer(state, setActiveCommlink("commlink-1"))
    const emptied = matrixReducer(filled, clearActiveCommlink())

    // Assert
    expect(filled.activeCommlinkId).toBe("commlink-1")
    expect(emptied).not.toHaveProperty("activeCommlinkId")
  })
})

describe.concurrent("setActiveNode / clearActiveNode", () => {
  it("sets and clears the active node id", () => {
    // Arrange
    const state = matrixReducer(undefined, { type: "@@INIT" })

    // Act
    const withActive = matrixReducer(state, setActiveNode("node-1"))
    const cleared = matrixReducer(withActive, clearActiveNode())

    // Assert
    expect(withActive.activeNodeId).toBe("node-1")
    expect(cleared.activeNodeId).toBeUndefined()
  })
})

describe.concurrent("startActiveProgram / stopActiveProgram", () => {
  it("starts a program without duplicating an already-running (sourceId, nodeId) pair", () => {
    // Arrange
    const state = matrixReducer(undefined, { type: "@@INIT" })
    const program = { sourceId: "program-1", nodeId: "node-1" }

    // Act
    const first = matrixReducer(state, startActiveProgram(program))
    const second = matrixReducer(first, startActiveProgram(program))

    // Assert
    expect(second.activePrograms).toEqual([program])
  })

  it("stops a running program", () => {
    // Arrange
    const program = { sourceId: "program-1", nodeId: "node-1" }
    const state = matrixReducer(undefined, startActiveProgram(program))

    // Act
    const next = matrixReducer(state, stopActiveProgram(program))

    // Assert
    expect(next.activePrograms).toHaveLength(0)
  })
})

describe.concurrent("clearMatrixSession", () => {
  it("wipes known nodes, active programs and the active node", () => {
    // Arrange
    let state = matrixReducer(undefined, addKnownNode(makeNode()))
    const [{ id }] = state.knownNodes
    state = matrixReducer(state, setActiveNode(id))
    state = matrixReducer(state, startActiveProgram({ sourceId: "program-1", nodeId: id }))

    // Act
    const next = matrixReducer(state, clearMatrixSession())

    // Assert
    expect(next.knownNodes).toEqual([])
    expect(next.activePrograms).toEqual([])
    expect(next.activeNodeId).toBeUndefined()
  })
})
