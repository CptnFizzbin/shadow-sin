import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { ActiveProgram } from "#data/matrix/activeProgram.ts"
import type { MatrixNodeData } from "#data/matrix/matrixNodeData.ts"
import { NodeType } from "#data/matrix/nodeType.ts"

import { AgentFormulas } from "./agentFormulas.ts"

const makeNode = (overrides: Partial<MatrixNodeData> & { id: string }): MatrixNodeData => ({
  kind: EntityKind.matrixNode,
  name: `Node ${overrides.id}`,
  nodeType: NodeType.general,
  attributes: { system: 4, firewall: 4, response: 5, signal: 3 },
  ...overrides,
})

describe.concurrent("AgentFormulas.findHostNode", () => {
  it("returns undefined when the Agent isn't Running anywhere", () => {
    // Arrange
    const nodes = [makeNode({ id: "node-1" })]
    const activePrograms: ActiveProgram[] = [{ sourceId: "other-program", nodeId: "node-1" }]

    // Act
    const hostNode = AgentFormulas.findHostNode("agent", activePrograms, nodes)

    // Assert
    expect(hostNode).toBeUndefined()
  })

  it("returns the node the Agent is Running on", () => {
    // Arrange
    const host = makeNode({ id: "node-2" })
    const nodes = [makeNode({ id: "node-1" }), host]
    const activePrograms: ActiveProgram[] = [{ sourceId: "agent", nodeId: "node-2" }]

    // Act
    const hostNode = AgentFormulas.findHostNode("agent", activePrograms, nodes)

    // Assert
    expect(hostNode).toBe(host)
  })

  it("prefers the node the Agent was started on most recently", () => {
    // Arrange
    const firstHost = makeNode({ id: "node-1" })
    const latestHost = makeNode({ id: "node-2" })
    const activePrograms: ActiveProgram[] = [
      { sourceId: "agent", nodeId: "node-1" },
      { sourceId: "other-program", nodeId: "node-1" },
      { sourceId: "agent", nodeId: "node-2" },
    ]

    // Act
    const hostNode = AgentFormulas.findHostNode("agent", activePrograms, [firstHost, latestHost])

    // Assert
    expect(hostNode).toBe(latestHost)
  })

  it("skips an entry whose node no longer exists", () => {
    // Arrange
    const host = makeNode({ id: "node-1" })
    const activePrograms: ActiveProgram[] = [
      { sourceId: "agent", nodeId: "node-1" },
      { sourceId: "agent", nodeId: "missing-node" },
    ]

    // Act
    const hostNode = AgentFormulas.findHostNode("agent", activePrograms, [host])

    // Assert
    expect(hostNode).toBe(host)
  })
})

describe.concurrent("AgentFormulas.getHostedAttributes", () => {
  it("is 0 Response and 0 Signal when the Agent has no host node", () => {
    // Arrange
    const activePrograms: ActiveProgram[] = []

    // Act
    const attributes = AgentFormulas.getHostedAttributes(undefined, activePrograms)

    // Assert
    expect(attributes).toEqual({ response: 0, signal: 0 })
  })

  it("reads Response and Signal from the host node", () => {
    // Arrange
    const host = makeNode({ id: "node-1" })
    const activePrograms: ActiveProgram[] = [{ sourceId: "agent", nodeId: "node-1" }]

    // Act
    const attributes = AgentFormulas.getHostedAttributes(host, activePrograms)

    // Assert
    expect(attributes).toEqual({ response: 5, signal: 3 })
  })

  it("slows Response once the host node reaches its Processor Limit", () => {
    // Arrange
    const host = makeNode({ id: "node-1", attributes: { system: 2, firewall: 4, response: 5, signal: 3 } })
    const activePrograms: ActiveProgram[] = [
      { sourceId: "agent", nodeId: "node-1" },
      { sourceId: "other-program", nodeId: "node-1" },
      { sourceId: "agent", nodeId: "elsewhere" },
    ]

    // Act
    const attributes = AgentFormulas.getHostedAttributes(host, activePrograms)

    // Assert
    expect(attributes).toEqual({ response: 4, signal: 3 })
  })
})
