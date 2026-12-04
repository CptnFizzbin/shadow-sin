import { fireEvent, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ItemCard } from "#app/components/ui/cards/itemCard/itemCard.tsx"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { renderWithProviders } from "#testUtils/renderUtils.tsx"

const noxKit: ItemData = {
  kind: EntityKind.item,
  items: { parentId: null, childIds: [] },
  id: "00000000-0000-0000-0000-000000000002",
  name: "NO2 Kit",
  itemType: ItemType.other,
  charges: { max: 3, used: 0, label: "Boosts" },
}

describe("ItemChargeTrack", () => {
  it("is shown on the Item's card", () => {
    // Arrange / Act
    renderWithProviders(<ItemCard item={noxKit} />, { runner: runnerDataFactory({ items: { [noxKit.id]: noxKit } }) })

    // Assert
    expect(screen.getByText("Boosts 3/3")).toBeDefined()
  })

  it("spends a charge in the Runner's store when the last box is tapped", () => {
    // Arrange
    const store = renderWithProviders(
      <ItemCard item={noxKit} />,
      { runner: runnerDataFactory({ items: { [noxKit.id]: noxKit } }) },
    )

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Boosts 3" }))

    // Assert
    expect(ItemSelectors.selectById(store.getState(), { itemId: noxKit.id })?.charges?.used).toBe(1)
  })
})
