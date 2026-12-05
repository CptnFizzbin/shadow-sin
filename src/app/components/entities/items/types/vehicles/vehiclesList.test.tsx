import { fireEvent, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { VehicleData } from "#data/items/vehicleData.ts"
import { VehicleCategory } from "#data/items/vehicleData.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { fillNameAndClickSave, renderInBuilder } from "#testUtils/renderUtils.tsx"

import { VehiclesList } from "./vehiclesList.tsx"

const bike: VehicleData = {
  kind: EntityKind.item,
  items: { parentId: null, childIds: [] },
  id: "00000000-0000-0000-0000-000000000001",
  name: "Suzuki Mirage",
  itemType: ItemType.vehicle,
  vehicleCategory: VehicleCategory.vehicle,
  vehicleType: "Bike",
  attributes: { handling: 5, pilot: 1, body: 4, armor: 6, sensors: 2 },
  accel: "1/2",
  speed: 5,
  damage: { physical: 0 },
}

const drone: VehicleData = {
  kind: EntityKind.item,
  items: { parentId: null, childIds: [] },
  id: "00000000-0000-0000-0000-000000000002",
  name: "MCT Fly-Spy",
  itemType: ItemType.vehicle,
  vehicleCategory: VehicleCategory.drone,
  vehicleType: "Micro",
  attributes: { handling: 4, pilot: 3, body: 0, armor: 0, sensors: 3 },
  accel: "5/10",
  speed: 10,
  damage: { physical: 0 },
}

describe("VehiclesList", () => {
  it("shows vehicles matching the category from the store", () => {
    // Arrange / Act
    renderInBuilder(<VehiclesList vehicleCategory={VehicleCategory.vehicle} />, {
      runner: runnerDataFactory({ items: { [bike.id]: bike, [drone.id]: drone } }),
    })

    // Assert
    expect(screen.getByText("Suzuki Mirage")).toBeDefined()
    expect(screen.queryByText("MCT Fly-Spy")).toBeNull()
    expect(screen.getByText("Handling: 5")).toBeDefined()
    expect(screen.getByText("Body: 4")).toBeDefined()
    expect(screen.getByText("Damage 0/10")).toBeDefined()
  })

  it("toggling a damage box dispatches setItem and updates the store", () => {
    // Arrange
    renderInBuilder(<VehiclesList vehicleCategory={VehicleCategory.vehicle} />, {
      runner: runnerDataFactory({ items: { [bike.id]: bike } }),
    })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "-1" }))

    // Assert
    expect(screen.getByText("Damage 3/10")).toBeDefined()
  })

  it("adding a vehicle dispatches addItem and updates the store", async () => {
    // Arrange
    renderInBuilder(<VehiclesList vehicleCategory={VehicleCategory.vehicle} />)

    // Act
    fireEvent.click(screen.getByRole("button", { name: /add vehicle/i }))
    fillNameAndClickSave("Ares Roadmaster")

    // Assert: the UI re-rendered off the updated store.
    expect(await screen.findByText("Ares Roadmaster")).toBeDefined()
  })

  it("removing a vehicle dispatches removeItem and updates the store", async () => {
    // Arrange
    renderInBuilder(<VehiclesList vehicleCategory={VehicleCategory.vehicle} />, {
      runner: runnerDataFactory({ items: { [bike.id]: bike } }),
    })
    expect(screen.getByText("Suzuki Mirage")).toBeDefined()

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }))

    // Assert: the UI re-rendered off the updated store.
    await waitFor(() => expect(screen.queryByText("Suzuki Mirage")).toBeNull())
  })
})
