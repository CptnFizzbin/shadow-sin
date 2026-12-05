import { describe, expect, it } from "vitest"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { FocusData } from "#data/items/magicalData.ts"
import { MagicalType } from "#data/items/magicalData.ts"
import { FocusType } from "#data/magic/focusData.ts"
import { SpellCategory } from "#data/magic/spellData.ts"

import { getFocusBonusDescription, getFocusLinkLabel } from "./focusDescriptions.ts"

const makeFocus = (overrides: Partial<FocusData> = {}): FocusData => ({
  kind: EntityKind.item,
  id: crypto.randomUUID() as UUID,
  name: "Focus",
  itemType: ItemType.magical,
  magicalType: MagicalType.focus,
  focusType: FocusType.Power,
  rating: 3,
  items: { parentId: null, childIds: [] },
  ...overrides,
})

describe.concurrent("getFocusLinkLabel", () => {
  it("names an Anchoring Focus's spell category", () => {
    // Arrange
    const focus = makeFocus({ focusType: FocusType.Anchoring, spellCategory: SpellCategory.Combat })

    // Act
    const label = getFocusLinkLabel(focus)

    // Assert
    expect(label).toBe("Combat spells")
  })

  it.each([FocusType.Centering, FocusType.Masking, FocusType.Shielding, FocusType.SymbolicLink])(
    "gives a %s Focus no link",
    (focusType) => {
      // Arrange
      const focus = makeFocus({ focusType })

      // Act
      const label = getFocusLinkLabel(focus)

      // Assert
      expect(label).toBeUndefined()
    },
  )
})

describe.concurrent("getFocusBonusDescription", () => {
  it.each([
    [makeFocus({ focusType: FocusType.Anchoring, spellCategory: SpellCategory.Combat }), "Anchors one of your Combat spells"],
    [makeFocus({ focusType: FocusType.Anchoring }), "Choose a spell category"],
    [makeFocus({ focusType: FocusType.Centering }), "+3 initiate grade when Centering against Drain"],
    [makeFocus({ focusType: FocusType.Masking }), "+3 initiate grade against attempts to pierce your Masking"],
    [makeFocus({ focusType: FocusType.Shielding }), "+3 initiate grade when Shielding with Counterspelling"],
    [makeFocus({ focusType: FocusType.SymbolicLink }), "+3 dice to establish a symbolic link to its ritual target"],
  ])("describes it as %j", (focus, expected) => {
    // Act
    const description = getFocusBonusDescription(focus)

    // Assert
    expect(description).toBe(expected)
  })
})
