import { fireEvent, screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AnyItemCard } from "#app/components/ui/cards/itemCard/anyItemCard.tsx"
import type { UUID } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { FocusData } from "#data/items/magicalData.ts"
import { MagicalType } from "#data/items/magicalData.ts"
import { FocusType } from "#data/magic/focusData.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { getItemCatalog } from "#data/runner/runnerTraits.ts"
import { renderInBuilder, renderWithProviders } from "#testUtils/renderUtils.tsx"

import { ItemActionsDialogProvider } from "./itemActionsDialogProvider.tsx"

const medkit: ItemData = {
  kind: EntityKind.item,
  id: "00000000-0000-0000-0000-000000000001" as UUID,
  name: "Medkit",
  itemType: ItemType.other,
  cost: 1000,
  items: { parentId: null, childIds: [] },
}

const renderCard = (nuyen = 100) => renderWithProviders(
  <ItemActionsDialogProvider>
    <AnyItemCard item={medkit} />
  </ItemActionsDialogProvider>,
  {
    runner: runnerDataFactory({
      items: { [medkit.id]: medkit },
      afterBuild: (data) => {
        data.nuyen.current = nuyen
      },
    }),
  },
)

describe("ItemActionsDialogProvider", () => {
  it("the card's menu button lists the Item's actions", async () => {
    // Arrange
    renderCard()

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))

    // Assert
    const dialog = await screen.findByRole("dialog", { name: "Medkit" })
    expect(dialog.textContent).toContain("Available")
    for (const label of ["Equip", "Stash", "Edit", "Sell", "Delete"]) {
      expect(screen.getByRole("button", { name: label })).toBeDefined()
    }
  })

  it("Stash stashes the Item", async () => {
    // Arrange
    const store = renderCard()

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(await screen.findByRole("button", { name: "Stash" }))

    // Assert
    await waitFor(() => expect(getItemCatalog(store.getState().runner)[medkit.id].state).toBe(ItemState.stashed))
  })

  it("Sell offers half the cost, credits it, and removes the Item", async () => {
    // Arrange
    const store = renderCard(100)

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(await screen.findByRole("button", { name: "Sell" }))
    fireEvent.click(await screen.findByRole("button", { name: "Sell for 500¥" }))

    // Assert
    await waitFor(() => expect(getItemCatalog(store.getState().runner)[medkit.id]).toBeUndefined())
    expect(store.getState().runner.nuyen.current).toBe(600)
  })

  it("Delete removes the Item once confirmed", async () => {
    // Arrange
    const store = renderCard()

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }))
    const confirmDialog = await screen.findByRole("dialog", { name: "Delete Medkit?" })
    fireEvent.click(within(confirmDialog).getByRole("button", { name: "Delete" }))

    // Assert
    await waitFor(() => expect(getItemCatalog(store.getState().runner)[medkit.id]).toBeUndefined())
  })
})

const powerFocus: FocusData = {
  kind: EntityKind.item,
  id: "00000000-0000-0000-0000-000000000002" as UUID,
  name: "Power Focus",
  itemType: ItemType.magical,
  magicalType: MagicalType.focus,
  focusType: FocusType.Power,
  rating: 3,
  items: { parentId: null, childIds: [] },
}

describe("ItemActionsDialogProvider in the Builder", () => {
  it("Bond charges the Focus's Force in BP instead of spending Karma", async () => {
    // Arrange
    const store = renderInBuilder(
      <ItemActionsDialogProvider>
        <AnyItemCard item={powerFocus} />
      </ItemActionsDialogProvider>,
      { runner: runnerDataFactory({ items: { [powerFocus.id]: powerFocus } }) },
    )
    const karmaBefore = store.getState().runner.karma

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(await screen.findByRole("button", { name: "Bond" }))
    fireEvent.click(await screen.findByRole("button", { name: "Bond for 3 BP" }))

    // Assert
    await waitFor(() => expect((getItemCatalog(store.getState().runner)[powerFocus.id] as FocusData).bonded).toBe(true))
    expect(store.getState().runner.karma).toEqual(karmaBefore)
  })
})
