import { waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { AnyDeviceData } from "#data/items/deviceData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { fillNameAndClickSave, renderInBuilder } from "#testUtils/renderUtils.tsx"
import { DialogCtrl } from "@cptn-fizzbin/dialog-ctrl"

import { DeviceFormDialog } from "./deviceFormDialog.tsx"

describe("DeviceFormDialog", () => {
  it("submits an item with ItemType.device", async () => {
    // Arrange
    const ctrl = new DialogCtrl<AnyDeviceData>()
    ctrl.open()
    renderInBuilder(<DeviceFormDialog ctrl={ctrl} />)

    // Act
    fillNameAndClickSave("Renraku Sensei")

    // Assert
    const savedItem = await ctrl.result()
    await waitFor(() => {
      expect(savedItem?.itemType).toBe(ItemType.device)
    })
  })

  it("saves a Commlink without the fields only other Devices have", async () => {
    // Arrange
    const ctrl = new DialogCtrl<AnyDeviceData>()
    ctrl.open()
    renderInBuilder(<DeviceFormDialog ctrl={ctrl} />)

    // Act
    fillNameAndClickSave("Renraku Sensei")

    // Assert
    const savedItem = await ctrl.result()
    expect(savedItem).toMatchObject({ deviceType: "commlink", model: "", operatingSystem: "" })
    expect(savedItem).not.toHaveProperty("customDeviceType")
  })
})
