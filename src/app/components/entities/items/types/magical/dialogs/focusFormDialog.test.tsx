import { fireEvent, screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ItemType } from "#data/items/itemType.ts"
import type { FocusData } from "#data/items/magicalData.ts"
import { MagicalType } from "#data/items/magicalData.ts"
import { FocusType } from "#data/magic/focusData.ts"
import { SpiritType } from "#data/magic/spiritData.ts"
import { renderInBuilder, renderWithProviders } from "#testUtils/renderUtils.tsx"
import { DialogCtrl } from "@cptn-fizzbin/dialog-ctrl"

import { FocusFormDialog } from "./focusFormDialog.tsx"

const pickOption = (dialog: HTMLElement, comboboxIndex: number, option: string) => {
  fireEvent.mouseDown(within(dialog).getAllByRole("combobox")[comboboxIndex])
  fireEvent.click(screen.getByRole("option", { name: option }))
}

describe("FocusFormDialog", () => {
  it("submits a Focus with the picked type, the spirit type it's tied to, and no Matrix presence", async () => {
    // Arrange
    const ctrl = new DialogCtrl<FocusData>()
    ctrl.open()
    renderInBuilder(<FocusFormDialog ctrl={ctrl} />)
    const dialog = screen.getByRole("dialog", { name: "Add Focus" })

    // Act
    fireEvent.change(within(dialog).getByLabelText(/^name$/i), { target: { value: "Ember Totem" } })
    pickOption(dialog, 0, FocusType.Summoning)
    pickOption(dialog, 1, "Spirit of Fire")
    fireEvent.click(within(dialog).getByRole("button", { name: /save/i }))

    // Assert
    const savedFocus = await ctrl.result()
    await waitFor(() => {
      expect(savedFocus).toMatchObject({
        itemType: ItemType.magical,
        magicalType: MagicalType.focus,
        name: "Ember Totem",
        focusType: FocusType.Summoning,
        spiritType: SpiritType.fire,
        rating: 1,
        bonded: false,
      })
    })
    // Magical gear has no Matrix presence by default, so the Focus stores no `matrix` at all.
    expect(savedFocus).not.toHaveProperty("matrix")
  })

  it("in the Builder, shows the BP it costs to Bond the Focus", () => {
    // Arrange
    const ctrl = new DialogCtrl<FocusData>()
    ctrl.open()
    renderInBuilder(<FocusFormDialog ctrl={ctrl} />)
    const dialog = screen.getByRole("dialog", { name: "Add Focus" })

    // Act
    pickOption(dialog, 0, FocusType.Spellcasting)

    // Assert
    expect(within(dialog).getByText("Bonding costs 1 BP.")).toBeDefined()
  })

  it("outside the Builder, shows the Karma it costs to Bond the Focus", () => {
    // Arrange
    const ctrl = new DialogCtrl<FocusData>()
    ctrl.open()
    renderWithProviders(<FocusFormDialog ctrl={ctrl} />)
    const dialog = screen.getByRole("dialog", { name: "Add Focus" })

    // Act
    pickOption(dialog, 0, FocusType.Spellcasting)

    // Assert
    expect(within(dialog).getByText("Bonding costs 4 Karma.")).toBeDefined()
  })

  it("groups the Focus types under Spells, Spirits, Empowering and Advanced, in that order", () => {
    // Arrange
    const ctrl = new DialogCtrl<FocusData>()
    ctrl.open()
    renderInBuilder(<FocusFormDialog ctrl={ctrl} />)
    const dialog = screen.getByRole("dialog", { name: "Add Focus" })

    // Act
    fireEvent.mouseDown(within(dialog).getAllByRole("combobox")[0])

    // Assert
    const menuText = [...screen.getByRole("listbox").children].map((entry) => entry.textContent)
    expect(menuText).toEqual([
      "Spells",
      FocusType.Spellcasting,
      FocusType.Counterspelling,
      FocusType.Sustaining,
      FocusType.Anchoring,
      "Spirits",
      FocusType.Summoning,
      FocusType.Banishing,
      FocusType.Binding,
      "Empowering",
      FocusType.Weapon,
      FocusType.Power,
      "Advanced",
      FocusType.Centering,
      FocusType.Masking,
      FocusType.Shielding,
      FocusType.SymbolicLink,
    ])
  })
})
