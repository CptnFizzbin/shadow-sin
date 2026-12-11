import { fireEvent, screen, waitFor, within } from "@testing-library/react"
import type { FC } from "react"
import { useMemo } from "react"
import { describe, expect, it, vi } from "vitest"

import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { itemDefaults, useItemForm } from "#forms/items/useItemForm.tsx"
import { renderInBuilder } from "#testUtils/renderUtils.tsx"
import { DialogCtrl } from "@cptn-fizzbin/dialog-ctrl"

import type { ItemDialogProps } from "./itemDialog.tsx"
import { ItemDialog } from "./itemDialog.tsx"

/**
 * Mirrors how real callers use ItemDialog (see itemDialog.test.tsx) — needed here because the
 * fixed/integrated toggle only renders as part of the Item Options dialog that ItemDialog opens.
 */
const ItemDialogWrapper: FC<{
  onSave?: (item: ItemData) => void | Promise<void>
} & Omit<ItemDialogProps, "form" | "ctrl">> = ({ onSave = vi.fn(), ...props }) => {
  const ctrl = useMemo(() => {
    const dialogCtrl = new DialogCtrl<ItemData>()
    dialogCtrl.open()
    return dialogCtrl
  }, [])

  const form = useItemForm({
    defaultValues: { ...itemDefaults, itemType: ItemType.other },
    onSubmit: async (submittedItem) => {
      await onSave(submittedItem)
    },
  })
  return <ItemDialog ctrl={ctrl} form={form} {...props} />
}

describe("ItemOptionsDialog", () => {
  it("lets every option be toggled, even ones a type defaults off", () => {
    // Arrange
    renderInBuilder(<ItemDialogWrapper title="Add Thing" options={{ showCost: false, showAvailability: false }} />)

    // Act
    fireEvent.click(screen.getByLabelText("Item options"))
    const optionsDialog = screen.getAllByRole("dialog").at(-1)!
    fireEvent.click(within(optionsDialog).getByLabelText(/has cost/i))

    // Assert
    for (const label of [/has rating/i, /can have multiple/i, /has availability/i, /is attachment/i, /is fixed/i]) {
      expect(within(optionsDialog).getByLabelText(label)).toBeTruthy()
    }
    expect((within(optionsDialog).getByLabelText(/has cost/i) as HTMLInputElement).checked).toBe(true)
    expect((within(optionsDialog).getByLabelText(/has availability/i) as HTMLInputElement).checked).toBe(false)
  })

  it("shows a required option checked and locks its toggle", () => {
    // Arrange
    renderInBuilder(<ItemDialogWrapper title="Add Thing" requiredOptions={["hasRating"]} />)

    // Act
    fireEvent.click(screen.getByLabelText("Item options"))
    const optionsDialog = screen.getAllByRole("dialog").at(-1)!

    // Assert
    const ratingToggle = within(optionsDialog).getByLabelText(/has rating/i) as HTMLInputElement
    expect(ratingToggle.checked).toBe(true)
    expect(ratingToggle.disabled).toBe(true)
    expect((within(optionsDialog).getByLabelText(/can have multiple/i) as HTMLInputElement).disabled).toBe(false)
  })

  it("requires the sub-item option when a parent item is required", () => {
    // Arrange
    renderInBuilder(<ItemDialogWrapper title="Add Thing" parentItemRequired />)

    // Act
    fireEvent.click(screen.getByLabelText("Item options"))
    const optionsDialog = screen.getAllByRole("dialog").at(-1)!

    // Assert
    const subItemToggle = within(optionsDialog).getByLabelText(/is attachment/i) as HTMLInputElement
    expect(subItemToggle.checked).toBe(true)
    expect(subItemToggle.disabled).toBe(true)
  })

  it("can unfix (uninegrate) an item after confirming, restoring the parent select", async () => {
    // Arrange
    renderInBuilder(<ItemDialogWrapper title="Add Thing" />)
    fireEvent.click(screen.getByLabelText("Item options"))
    const optionsDialog = screen.getAllByRole("dialog").at(-1)!
    fireEvent.click(within(optionsDialog).getByLabelText(/is attachment/i))
    fireEvent.click(within(optionsDialog).getByLabelText(/is fixed/i))
    expect(document.querySelector("[role=\"combobox\"]")?.getAttribute("aria-disabled")).toBe("true")

    // Act — uncheck "fixed"; a confirmation dialog must appear and be confirmable
    fireEvent.click(within(optionsDialog).getByLabelText(/is fixed/i))
    const confirmDialog = await screen.findByText(/make item removable/i)
    fireEvent.click(within(confirmDialog.closest("[role=\"dialog\"]")!).getByRole("button", { name: /make removable/i }))

    // Assert — the fixed checkbox is unchecked and the parent select is enabled again
    await waitFor(() => {
      expect((within(optionsDialog).getByLabelText(/is fixed/i) as HTMLInputElement).checked).toBe(false)
    })
    expect(document.querySelector("[role=\"combobox\"]")?.getAttribute("aria-disabled")).toBeNull()
  })
})
