import { fireEvent, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { AgentData } from "#data/items/agentData.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { ProgramData } from "#data/items/programData.ts"
import { ProgramType } from "#data/items/programData.ts"
import { AccessLevel } from "#data/matrix/accessLevel.ts"
import { NodeType } from "#data/matrix/nodeType.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { makeAgent } from "#testUtils/fixtures/makeAgent.ts"
import { renderWithProviders, renderWithRunner } from "#testUtils/renderUtils.tsx"

import { AgentDataCard } from "./agentDataCard.tsx"

const fakeAgent = makeAgent()

describe("AgentDataCard", () => {
  it("renders the agent's rating and matrix attributes", () => {
    // Arrange / Act
    renderWithRunner(<AgentDataCard agent={fakeAgent} />, { [fakeAgent.id]: fakeAgent })

    // Assert
    expect(screen.getByText("Griffin")).toBeDefined()
    expect(screen.getByText("Rating: 3")).toBeDefined()
    expect(screen.getByText("System: 4")).toBeDefined()
    expect(screen.getByText("Firewall: 2")).toBeDefined()
  })

  it("shows the Response and Signal of the node the agent is running on", () => {
    // Arrange
    const runner = runnerDataFactory({
      items: { [fakeAgent.id]: fakeAgent },
      afterBuild: (data) => {
        data.gameState.matrix = {
          knownNodes: [{
            kind: EntityKind.matrixNode,
            id: "host-node",
            name: "Ares Sales Node",
            attributes: { system: 4, firewall: 4, response: 5, signal: 3 },
            nodeType: NodeType.general,
            accessLevel: AccessLevel.user,
          }],
          activePrograms: [{ sourceId: fakeAgent.id, nodeId: "host-node" }],
        }
      },
    })

    // Act
    renderWithProviders(<AgentDataCard agent={fakeAgent} />, { runner })

    // Assert
    expect(screen.getByText("Response: 5")).toBeDefined()
    expect(screen.getByText("Signal: 3")).toBeDefined()
  })

  it("shows 0 Response and Signal while the agent isn't running anywhere", () => {
    // Arrange / Act
    renderWithRunner(<AgentDataCard agent={fakeAgent} />, { [fakeAgent.id]: fakeAgent })

    // Assert
    expect(screen.getByText("Response: 0")).toBeDefined()
    expect(screen.getByText("Signal: 0")).toBeDefined()
  })

  it("navigates via onOpen when tapped", () => {
    // Arrange
    const onOpen = vi.fn()
    renderWithRunner(<AgentDataCard agent={fakeAgent} onOpen={onOpen} />, { [fakeAgent.id]: fakeAgent })

    // Act
    fireEvent.click(screen.getByText("Griffin"))

    // Assert
    expect(onOpen).toHaveBeenCalledOnce()
  })

  it("shows a Program currently attached to (running on) the agent", () => {
    // Arrange
    const runningProgram: ProgramData = {
      kind: EntityKind.item,
      items: { parentId: fakeAgent.id, childIds: [] },
      id: crypto.randomUUID(),
      name: "Analyze",
      itemType: ItemType.program,
      rating: 4,
      programType: ProgramType.other,
    }
    const agentWithChild: AgentData = { ...fakeAgent, items: { ...fakeAgent.items, childIds: [runningProgram.id] } }

    // Act
    renderWithRunner(<AgentDataCard agent={agentWithChild} />, {
      [agentWithChild.id]: agentWithChild,
      [runningProgram.id]: runningProgram,
    })

    // Assert
    expect(screen.getByText("Analyze")).toBeDefined()
  })

  it("removing the agent dispatches programs.destroy and updates the store", async () => {
    // Arrange
    const runnerStore = renderWithRunner(<AgentDataCard agent={fakeAgent} />, { [fakeAgent.id]: fakeAgent })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }))

    // Assert
    await waitFor(() => expect(runnerStore.getState().items[fakeAgent.id]).toBeUndefined())
  })
})
