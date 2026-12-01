import { fireEvent, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { WeaponData } from "#data/items/weaponData.ts"
import { WeaponType } from "#data/items/weaponData.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { SkillKey } from "#data/skills/skillKey.ts"
import { makeAgent } from "#testUtils/fixtures/makeAgent.ts"
import { renderWithProviders } from "#testUtils/renderUtils.tsx"

import { AnyItemCard } from "./anyItemCard.tsx"

const weapon: WeaponData = {
  kind: EntityKind.item,
  items: { parentId: null, childIds: [] },
  id: "00000000-0000-0000-0000-000000000001",
  name: "Ares Predator V",
  itemType: ItemType.weapon,
  weaponType: WeaponType.firearm,
  skill: SkillKey.pistols,
  dmg: "8P",
}

const runnerStoreWithWeapon = () =>
  runnerDataFactory({ items: { [weapon.id]: weapon } })

const agent = makeAgent({ id: "00000000-0000-0000-0000-000000000004" })

describe("AnyItemCard", () => {
  it("dispatches weapons to WeaponDataCard", () => {
    renderWithProviders(<AnyItemCard item={weapon} />, { runner: runnerStoreWithWeapon() })

    expect(screen.getByText("Ares Predator V")).toBeDefined()
    expect(screen.getByText("DV: 8P")).toBeDefined()
  })

  it("falls back to ItemCard for item types without a typed card", () => {
    // Arrange
    const onRemove = vi.fn()
    const item: ItemData = {
      kind: EntityKind.item,
      items: { parentId: null, childIds: [] },
      id: "00000000-0000-0000-0000-000000000002",
      name: "Cyberdeck Firmware",
      itemType: ItemType.software,
    }
    renderWithProviders(<AnyItemCard item={item} onRemove={onRemove} />, {
      runner: runnerDataFactory({ items: { [item.id]: item } }),
    })

    // Act: typed cards ignore onRemove and handle removal themselves; only the ItemCard
    // fallback wires it into the actions menu.
    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }))

    // Assert
    expect(screen.getByText("Cyberdeck Firmware")).toBeDefined()
    expect(onRemove).toHaveBeenCalledOnce()
  })

  it("dispatches Agents (Program items with programType agent) to AgentDataCard", () => {
    renderWithProviders(<AnyItemCard item={agent} />, {
      runner: runnerDataFactory({ items: { [agent.id]: agent } }),
    })

    expect(screen.getByText("Griffin")).toBeDefined()
    expect(screen.getByText("System: 4")).toBeDefined()
    expect(screen.getByText("Firewall: 2")).toBeDefined()
  })

  it("dispatches miscellaneous items to OtherDataCard", () => {
    // Arrange
    const itemId = "00000000-0000-0000-0000-000000000003"
    const childId = "00000000-0000-0000-0000-000000000005"
    const item: ItemData = {
      kind: EntityKind.item,
      items: { parentId: null, childIds: [childId] },
      id: itemId,
      name: "Survival Kit",
      itemType: ItemType.other,
    }
    const child: ItemData = {
      kind: EntityKind.item,
      items: { parentId: itemId, childIds: [] },
      id: childId,
      name: "Flashlight",
      itemType: ItemType.other,
    }

    // Act
    renderWithProviders(<AnyItemCard item={item} />, {
      runner: runnerDataFactory({ items: { [item.id]: item, [child.id]: child } }),
    })

    // Assert: OtherDataCard lists the item's children and always supplies its own Remove action,
    // neither of which the plain ItemCard fallback renders.
    expect(screen.getByText("Survival Kit")).toBeDefined()
    expect(screen.getByText("Flashlight")).toBeDefined()
    expect(screen.getByRole("button", { name: "Actions menu" })).toBeDefined()
  })

  it("passes onOpen through to the rendered card", () => {
    const onOpen = vi.fn()
    renderWithProviders(<AnyItemCard item={weapon} onOpen={onOpen} />, {
      runner: runnerStoreWithWeapon(),
    })

    // WeaponDataCard always has its own Actions menu button (it self-handles Remove), so the
    // title text — which bubbles up to the card's own onClick — is the unambiguous target.
    fireEvent.click(screen.getByText("Ares Predator V"))

    expect(onOpen).toHaveBeenCalledOnce()
  })

  it("passes onEdit through to the rendered card's actions menu", () => {
    const onEdit = vi.fn()
    renderWithProviders(<AnyItemCard item={weapon} onEdit={onEdit} />, {
      runner: runnerStoreWithWeapon(),
    })

    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }))

    expect(onEdit).toHaveBeenCalledOnce()
  })
})
