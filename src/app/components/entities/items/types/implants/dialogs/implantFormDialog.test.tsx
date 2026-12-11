import { screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { ImplantData } from "#data/items/implantData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { fillNameAndClickSave, renderInBuilder } from "#testUtils/renderUtils.tsx"
import { DialogCtrl } from "@cptn-fizzbin/dialog-ctrl"

import { ImplantFormDialog } from "./implantFormDialog.tsx"

describe("ImplantFormDialog", () => {
  it("submits an item with ItemType.implant", async () => {
    // Arrange
    const ctrl = new DialogCtrl<ImplantData>()
    ctrl.open()
    renderInBuilder(<ImplantFormDialog ctrl={ctrl} />)

    // Act
    fillNameAndClickSave("Wired Reflexes 1")

    // Assert
    const savedItem = await ctrl.result()
    await waitFor(() => {
      expect(savedItem?.itemType).toBe(ItemType.implant)
    })
  })

  it("offers Implanted rather than Equipped as the implant's state", () => {
    // Arrange
    const ctrl = new DialogCtrl<ImplantData>()
    ctrl.open()

    // Act
    renderInBuilder(<ImplantFormDialog ctrl={ctrl} />)

    // Assert
    const stateGroup = screen.getByRole("group", { name: "Item state" })
    expect(within(stateGroup).getByRole("button", { name: "Implanted" })).toBeDefined()
    expect(within(stateGroup).queryByRole("button", { name: "Equipped" })).toBeNull()
  })

  it("puts the implant's Type after its Name, ahead of its Rating and Grade", () => {
    // Arrange
    const ctrl = new DialogCtrl<ImplantData>()
    ctrl.open()

    // Act
    renderInBuilder(<ImplantFormDialog ctrl={ctrl} />)

    // Assert
    const name = screen.getByLabelText(/^name$/i)
    // MUI selects carry no accessible name here, so locate them by their visible labels.
    const type = screen.getByText("Type", { selector: "label" })
    const rating = screen.getByLabelText(/^rating$/i)
    const grade = screen.getByText("Grade", { selector: "label" })
    expect(name.compareDocumentPosition(type) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(type.compareDocumentPosition(rating) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(rating.compareDocumentPosition(grade) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
