import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { FC, PropsWithChildren } from "react"
import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { AccessLevel } from "#data/matrix/accessLevel.ts"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import type { MatrixGameState } from "#data/matrix/matrixGameState.ts"
import { NodeType } from "#data/matrix/nodeType.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { RunnerStoreProvider } from "#state/runner/runnerStoreProvider.tsx"
import { createRunnerStateStore } from "#state/runnerState.ts"

import { KnownNodesList } from "./knownNodesList.tsx"

const arcologyNode: KnownNode = {
  kind: EntityKind.matrixNode,
  id: "00000000-0000-4000-8000-000000000001",
  name: "Renraku Arcology",
  attributes: { system: 4, firewall: 5, response: 3, signal: 6 },
  nodeType: NodeType.general,
  accessLevel: AccessLevel.public,
}

function renderWithMatrixState(matrixState: MatrixGameState, programs: { id: string, name: string }[] = []) {
  const runnerData = runnerDataFactory({ afterBuild: (data) => {
    data.gameState.matrix = matrixState
    for (const { id, name } of programs) {
      data._data_.items[id] = {
        kind: EntityKind.item,
        id,
        name,
        itemType: ItemType.program,
        items: { parentId: null, childIds: [] },
      } as ItemData
    }
  } })
  const store = createRunnerStateStore({ mode: "viewer", runner: runnerData })

  const Wrapper: FC<PropsWithChildren> = ({ children }) => (
    <RunnerStoreProvider store={store}>{children}</RunnerStoreProvider>
  )

  render(<KnownNodesList />, { wrapper: Wrapper })

  return store
}

/** Opens the (single) card's EntityCard actions menu and clicks the named menu item. */
function clickCardAction(name: string) {
  fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
  fireEvent.click(screen.getByRole("menuitem", { name }))
}

describe("KnownNodesList", () => {
  it("shows known nodes from the store", () => {
    // Arrange / Act
    renderWithMatrixState({ knownNodes: [arcologyNode], activePrograms: [] })

    // Assert
    expect(screen.getByText("Renraku Arcology")).toBeDefined()
  })

  it("shows the Processor Limit and the penalized Response of a node over its limit", () => {
    // Arrange
    const activePrograms = [
      { sourceId: "a", nodeId: arcologyNode.id },
      { sourceId: "b", nodeId: arcologyNode.id },
      { sourceId: "c", nodeId: arcologyNode.id },
      { sourceId: "d", nodeId: arcologyNode.id },
      { sourceId: "e", nodeId: "other-node" },
    ]

    // Act
    renderWithMatrixState({ knownNodes: [arcologyNode], activePrograms })

    // Assert
    expect(screen.getByText("Processor Limit: 4/4")).toBeDefined()
    expect(screen.getByText("Rsp: 2")).toBeDefined()
  })

  it("shows an empty state when there are no known nodes", () => {
    // Arrange / Act
    renderWithMatrixState({ knownNodes: [], activePrograms: [] })

    // Assert
    expect(screen.getByText("No Known Nodes yet")).toBeDefined()
  })

  it("adding a node through the dialog dispatches addKnownNode", async () => {
    // Arrange
    const store = renderWithMatrixState({ knownNodes: [], activePrograms: [] })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Add Known Node" }))
    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Ares Datavault" } })
    fireEvent.click(screen.getByRole("button", { name: "Save" }))

    // Assert: state updated...
    await waitFor(() => expect(store.getState().runner.gameState.matrix.knownNodes).toHaveLength(1))
    expect(store.getState().runner.gameState.matrix.knownNodes[0].name).toBe("Ares Datavault")
    expect(store.getState().runner.gameState.matrix.knownNodes[0].accessLevel).toBe(AccessLevel.public)
    // ...and the UI re-rendered off that same state.
    expect(screen.getByText("Ares Datavault")).toBeDefined()
  })

  it("removing a node, once confirmed, removes it from the store and the UI", async () => {
    // Arrange
    const store = renderWithMatrixState({ knownNodes: [arcologyNode], activePrograms: [] })

    // Act
    clickCardAction("Remove")
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }))

    // Assert: state updated...
    await waitFor(() => expect(store.getState().runner.gameState.matrix.knownNodes).toHaveLength(0))
    // ...and the UI re-rendered off that same state.
    expect(screen.queryByText("Renraku Arcology")).toBeNull()
  })

  it("setting a node active updates the store and shows the Active chip", async () => {
    // Arrange
    const store = renderWithMatrixState({ knownNodes: [arcologyNode], activePrograms: [] })

    // Act
    clickCardAction("Set Active")

    // Assert: state updated...
    await waitFor(() => expect(store.getState().runner.gameState.matrix.activeNodeId).toBe("00000000-0000-4000-8000-000000000001"))
    // ...and the UI re-rendered off that same state — the actions menu stays open (custom
    // Actions don't auto-close it, unlike the fixed Edit/Remove items) and now offers Deactivate.
    expect(screen.getByText("Active")).toBeDefined()
    expect(screen.getByRole("menuitem", { name: "Deactivate" })).toBeDefined()
  })

  it("deactivating the active node clears activeNodeId without removing the node", async () => {
    // Arrange
    const store = renderWithMatrixState({
      knownNodes: [arcologyNode],
      activeNodeId: "00000000-0000-4000-8000-000000000001",
      activePrograms: [],
    })

    // Act
    clickCardAction("Deactivate")

    // Assert
    await waitFor(() => expect(store.getState().runner.gameState.matrix.activeNodeId).toBeUndefined())
    expect(store.getState().runner.gameState.matrix.knownNodes).toHaveLength(1)
    expect(screen.queryByText("Active")).toBeNull()
  })

  it("removing the active node also clears activeNodeId", async () => {
    // Arrange
    const store = renderWithMatrixState({
      knownNodes: [arcologyNode],
      activeNodeId: "00000000-0000-4000-8000-000000000001",
      activePrograms: [],
    })

    // Act
    clickCardAction("Remove")
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }))

    // Assert
    await waitFor(() => expect(store.getState().runner.gameState.matrix.knownNodes).toHaveLength(0))
    expect(store.getState().runner.gameState.matrix.activeNodeId).toBeUndefined()
  })

  it("editing a node through the dialog dispatches updateKnownNode", async () => {
    // Arrange
    const store = renderWithMatrixState({ knownNodes: [arcologyNode], activePrograms: [] })

    // Act
    clickCardAction("Edit")
    const nameField = await screen.findByLabelText("Name")
    fireEvent.change(nameField, { target: { value: "Renraku Tsurugi" } })
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Save" }))

    // Assert
    await waitFor(() => expect(store.getState().runner.gameState.matrix.knownNodes[0].name).toBe("Renraku Tsurugi"))
    expect(store.getState().runner.gameState.matrix.knownNodes[0].id).toBe("00000000-0000-4000-8000-000000000001")
  })

  it("clearing the session, once confirmed, wipes nodes, active programs and the active node", async () => {
    // Arrange
    const store = renderWithMatrixState({
      knownNodes: [arcologyNode],
      activeNodeId: "00000000-0000-4000-8000-000000000001",
      activePrograms: [{ sourceId: "program-1", nodeId: "00000000-0000-4000-8000-000000000001" }],
    })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Clear Matrix Session" }))
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Clear Session" }))

    // Assert
    await waitFor(() => expect(store.getState().runner.gameState.matrix.knownNodes).toHaveLength(0))
    expect(store.getState().runner.gameState.matrix.activePrograms).toHaveLength(0)
    expect(store.getState().runner.gameState.matrix.activeNodeId).toBeUndefined()
  })

  it("cancelling the clear leaves the session untouched", async () => {
    // Arrange
    const matrixState: MatrixGameState = {
      knownNodes: [arcologyNode],
      activeNodeId: "00000000-0000-4000-8000-000000000001",
      activePrograms: [{ sourceId: "program-1", nodeId: "00000000-0000-4000-8000-000000000001" }],
    }
    const store = renderWithMatrixState(matrixState)

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Clear Matrix Session" }))
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }))

    // Assert
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(store.getState().runner.gameState.matrix).toEqual(matrixState)
  })

  it("loading an owned Program from a node's picker starts it on that node only", async () => {
    // Arrange
    const otherNode: KnownNode = { ...arcologyNode, id: "00000000-0000-4000-8000-000000000002", name: "Ares Datavault" }
    const store = renderWithMatrixState(
      { knownNodes: [arcologyNode, otherNode], activePrograms: [{ sourceId: "p1", nodeId: "00000000-0000-4000-8000-000000000002" }] },
      [{ id: "p1", name: "Browse" }],
    )

    // Act
    fireEvent.mouseDown(screen.getAllByRole("combobox", { name: "Load Program" })[0])
    fireEvent.click(await screen.findByRole("option", { name: "Browse" }))

    // Assert
    await waitFor(() => expect(store.getState().runner.gameState.matrix.activePrograms).toEqual([
      { sourceId: "p1", nodeId: "00000000-0000-4000-8000-000000000002" },
      { sourceId: "p1", nodeId: "00000000-0000-4000-8000-000000000001" },
    ]))
  })

  it("stopping a running Program from its node removes only that entry", async () => {
    // Arrange
    const store = renderWithMatrixState(
      {
        knownNodes: [arcologyNode],
        activePrograms: [{ sourceId: "p1", nodeId: "00000000-0000-4000-8000-000000000001" }, { sourceId: "p1", nodeId: "00000000-0000-4000-8000-000000000002" }],
      },
      [{ id: "p1", name: "Browse" }],
    )

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Stop Browse" }))

    // Assert
    await waitFor(() => expect(store.getState().runner.gameState.matrix.activePrograms).toEqual([
      { sourceId: "p1", nodeId: "00000000-0000-4000-8000-000000000002" },
    ]))
  })
})
