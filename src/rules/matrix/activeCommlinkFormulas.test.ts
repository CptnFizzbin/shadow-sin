import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { MetatypeType } from "#data/biology/metatypeData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"

import { ActiveCommlinkFormulas } from "./activeCommlinkFormulas.ts"

const makeItem = (id: string, overrides: Partial<ItemData> = {}): ItemData => ({
  kind: EntityKind.item,
  id,
  name: `Item ${id}`,
  itemType: ItemType.device,
  items: { parentId: null, childIds: [] },
  ...overrides,
})

const catalogOf = (...items: ItemData[]) => Object.fromEntries(items.map((item) => [item.id, item]))

describe.concurrent("ActiveCommlinkFormulas.hasActiveCommlinkSlot", () => {
  it.for([
    { metatype: MetatypeType.Human, expected: true },
    { metatype: MetatypeType.AI, expected: false },
  ])("is $expected for a $metatype Runner", ({ metatype, expected }) => {
    // Arrange / Act
    const hasSlot = ActiveCommlinkFormulas.hasActiveCommlinkSlot(metatype)

    // Assert
    expect(hasSlot).toBe(expected)
  })
})

describe.concurrent("ActiveCommlinkFormulas.getCandidates", () => {
  it("offers On Hand Devices with a node of their own", () => {
    // Arrange
    const items = catalogOf(
      makeItem("commlink"),
      makeItem("stashed", { state: ItemState.stashed }),
      makeItem("offline", { matrix: false }),
      makeItem("gun", { itemType: ItemType.firearm }),
      makeItem("nested", { items: { parentId: "commlink", childIds: [] } }),
    )

    // Act
    const candidates = ActiveCommlinkFormulas.getCandidates(items)

    // Assert
    expect(candidates.map(({ id }) => id)).toEqual(["commlink"])
  })
})

describe.concurrent("ActiveCommlinkFormulas.resolveNode", () => {
  it("resolves the slot's Device to its node", () => {
    // Arrange
    const items = catalogOf(makeItem("commlink", { matrix: { attributes: { [AttributeKey.response]: 4 } } }))

    // Act
    const node = ActiveCommlinkFormulas.resolveNode(items, "commlink")

    // Assert
    expect(node?.attributes[AttributeKey.response]).toBe(4)
  })

  it.for([
    { activeCommlinkId: undefined, case: "an empty slot" },
    { activeCommlinkId: "missing", case: "a missing Item" },
    { activeCommlinkId: "stashed", case: "a Stashed Device" },
  ])("returns null for $case", ({ activeCommlinkId }) => {
    // Arrange
    const items = catalogOf(makeItem("stashed", { state: ItemState.stashed }))

    // Act
    const node = ActiveCommlinkFormulas.resolveNode(items, activeCommlinkId)

    // Assert
    expect(node).toBeNull()
  })
})
