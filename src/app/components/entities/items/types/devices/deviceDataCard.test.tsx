import { fireEvent, screen, waitFor } from "@testing-library/react"
import type { FC } from "react"
import { describe, expect, it, vi } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { AnyDeviceData, CommlinkData } from "#data/items/deviceData.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { ProgramData } from "#data/items/programData.ts"
import { ProgramType } from "#data/items/programData.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { renderWithRunner } from "#testUtils/renderUtils.tsx"

import { DeviceDataCard } from "./deviceDataCard.tsx"

const commlink: CommlinkData = {
  kind: EntityKind.item,
  items: { parentId: null, childIds: [] },
  id: crypto.randomUUID(),
  name: "Renraku Sensei",
  itemType: ItemType.device,
  deviceType: "commlink",
  model: "Renraku Sensei",
  matrix: { rating: 4, attributes: { response: 3, signal: 3, system: 4, firewall: 4 } },
}

const runningProgram: ProgramData = {
  kind: EntityKind.item,
  id: crypto.randomUUID(),
  name: "Analyze",
  itemType: ItemType.program,
  rating: 2,
  programType: ProgramType.dataSearch,
  items: { parentId: commlink.id, childIds: [] },
}

const deviceWithProgram: AnyDeviceData = { ...commlink, items: { ...commlink.items, childIds: [runningProgram.id] } }

const renderDeviceCard = (device: AnyDeviceData, extraGear: Record<string, ProgramData> = {}, onOpen?: () => void) =>
  renderWithRunner(<DeviceDataCard device={device} onOpen={onOpen} />, { [device.id]: device, ...extraGear })

interface RemovableDeviceCardProps {
  deviceId: AnyDeviceData["id"]
}

/**
 * Stops rendering `DeviceDataCard` once its device is gone from the store — the same guard every
 * real caller gets for free by mapping over the store's device list. A `DeviceDataCard` kept
 * mounted with a `device.id` no longer in gear would otherwise re-run its own `selectChildrenOf`
 * selector against a missing parent and throw.
 */
const RemovableDeviceCard: FC<RemovableDeviceCardProps> = ({ deviceId }) => {
  const device = useRunnerSelector(ItemSelectors.selectById, { itemId: deviceId }) as AnyDeviceData | undefined
  return device ? <DeviceDataCard device={device} /> : null
}

const renderRemovableDeviceCard = (device: AnyDeviceData, extraGear: Record<string, ProgramData> = {}) =>
  renderWithRunner(<RemovableDeviceCard deviceId={device.id} />, { [device.id]: device, ...extraGear })

describe("DeviceDataCard", () => {
  it("renders the device's model as its SubType, and its comm stats", () => {
    // Arrange / Act
    renderDeviceCard(commlink)

    // Assert
    expect(screen.getAllByText("Renraku Sensei")).toHaveLength(2) // title + SubType (same model name)
    expect(screen.getByText("Rating: 4")).toBeDefined()
    expect(screen.getByText("Res: 3")).toBeDefined()
    expect(screen.getByText("Sig: 3")).toBeDefined()
    expect(screen.getByText("Sys: 4")).toBeDefined()
    expect(screen.getByText("FW: 4")).toBeDefined()
  })

  it("omits comm stats the device doesn't have", () => {
    // Arrange / Act
    renderDeviceCard({
      ...commlink,
      matrix: undefined,
    })

    // Assert
    expect(screen.queryByText(/Rating:/)).toBeNull()
    expect(screen.queryByText(/Res:/)).toBeNull()
    expect(screen.queryByText(/Sig:/)).toBeNull()
    expect(screen.queryByText(/Sys:/)).toBeNull()
    expect(screen.queryByText(/FW:/)).toBeNull()
  })

  it("labels a Commlink with a blank model as a Commlink", () => {
    // Arrange / Act
    renderDeviceCard({ ...commlink, model: "" })

    // Assert
    expect(screen.getByText("Commlink")).toBeDefined()
  })

  it("falls back to a custom device type label when it isn't a commlink", () => {
    // Arrange / Act
    const { model: _model, ...item } = commlink
    renderDeviceCard({ ...item, deviceType: "other", customDeviceType: "Sensor Array" })

    // Assert
    expect(screen.getByText("Sensor Array")).toBeDefined()
  })

  it("renders nested programs as subitems with their own rating", () => {
    // Arrange / Act
    renderDeviceCard(deviceWithProgram, { [runningProgram.id]: runningProgram })

    // Assert
    expect(screen.getByText("Analyze")).toBeDefined()
    expect(screen.getByText("Rating: 2")).toBeDefined()
  })

  it("navigates via onOpen when tapped", () => {
    // Arrange
    const onOpen = vi.fn()
    renderDeviceCard(commlink, {}, onOpen)

    // Act: click a stat chip rather than getByRole("button") — the device always wires onRemove,
    // so the card's own Actions menu button is also present.
    fireEvent.click(screen.getByText("Res: 3"))

    // Assert
    expect(onOpen).toHaveBeenCalledOnce()
  })

  it("removing the device dispatches removeItem for it and its programs", async () => {
    // Arrange
    const runnerStore = renderRemovableDeviceCard(deviceWithProgram, { [runningProgram.id]: runningProgram })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }))

    // Assert
    await waitFor(() => expect(runnerStore.getState().items[deviceWithProgram.id]).toBeUndefined())
    expect(runnerStore.getState().items[runningProgram.id]).toBeUndefined()
  })
})
