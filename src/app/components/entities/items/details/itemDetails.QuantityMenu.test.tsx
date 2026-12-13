import { fireEvent, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { createItemMap } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { getItemCatalog } from "#data/runner/runnerData.ts"
import { renderWithRunner } from "#testUtils/renderUtils.tsx"

import { ItemDetailsQuantityMenu } from "./itemDetails.QuantityMenu.tsx"

const rounds: ItemData = {
  kind: EntityKind.item,
  items: { parentId: null, childIds: [] },
  id: "00000000-0000-0000-0000-000000000001",
  name: "Regular Ammo",
  itemType: ItemType.other,
  quantity: 5,
}

describe("ItemDetailsQuantityMenu", () => {
  it("Use spends one unit of an Item that isn't a Consumable", async () => {
    // Arrange
    const store = renderWithRunner(<ItemDetailsQuantityMenu item={rounds} />, createItemMap(rounds))

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Edit Quantity" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Use" }))

    // Assert
    await waitFor(() => expect(getItemCatalog(store.getState().runner)[rounds.id].quantity).toBe(4))
  })

  it("Adjust sets the quantity directly", async () => {
    // Arrange
    const store = renderWithRunner(<ItemDetailsQuantityMenu item={rounds} />, createItemMap(rounds))

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Edit Quantity" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Adjust" }))
    fireEvent.change(await screen.findByLabelText("Quantity"), { target: { value: "6" } })
    fireEvent.click(await screen.findByRole("button", { name: "Set Quantity" }))

    // Assert
    await waitFor(() => expect(getItemCatalog(store.getState().runner)[rounds.id].quantity).toBe(6))
  })

  it("offers Buy while playing the Runner", async () => {
    // Arrange
    renderWithRunner(<ItemDetailsQuantityMenu item={rounds} />, createItemMap(rounds))

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Edit Quantity" }))

    // Assert
    expect(await screen.findByRole("menuitem", { name: "Buy" })).toBeDefined()
  })
})
