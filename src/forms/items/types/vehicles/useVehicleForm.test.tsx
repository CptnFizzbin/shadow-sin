import { act, renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { VehicleData } from "#data/items/vehicleData.ts"
import { VehicleCategory } from "#data/items/vehicleData.ts"

import { useVehicleForm } from "./useVehicleForm.tsx"

describe("useVehicleForm", () => {
  it("keeps a vehicle's Charges through an edit", async () => {
    // Arrange
    const vehicle: VehicleData = {
      kind: EntityKind.item,
      id: crypto.randomUUID(),
      itemType: ItemType.vehicle,
      vehicleCategory: VehicleCategory.vehicle,
      vehicleType: "Car",
      name: "Hotrod",
      handling: 1,
      accel: "15/30",
      pilot: 1,
      speed: 120,
      body: 10,
      armor: 4,
      sensor: 1,
      items: { parentId: null, childIds: [] },
      charges: { max: 2, used: 0, label: "NO2 Boosts" },
    }
    const onSubmit = vi.fn()
    const { result } = renderHook(() => useVehicleForm({ vehicle, onSubmit }))

    // Act
    await act(() => result.current.handleSubmit())

    // Assert
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ charges: { max: 2, used: 0, label: "NO2 Boosts" } }),
      expect.anything(),
    )
  })
})
