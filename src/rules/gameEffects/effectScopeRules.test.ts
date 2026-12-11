import { describe, expect, it } from "vitest"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { EffectScope } from "#data/gameEffects/effectScope.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"

import { getScopeRecipients } from "./effectScopeRules.ts"

const item = (id: UUID, itemType: ItemType, parentId: UUID | null = null): ItemData => ({
  kind: EntityKind.item,
  id,
  name: id,
  itemType,
  items: { parentId, childIds: [] },
})

/** Builds a catalog from `items`, filling in each one's `childIds` from the others' `parentId`. */
const catalog = (...items: ItemData[]): ItemCatalog => Object.fromEntries(items.map((parent) => {
  const childIds = items.filter((child) => child.items.parentId === parent.id).map((child) => child.id)
  return [parent.id, { ...parent, items: { ...parent.items, childIds } }]
}))

// drone
// ├── autosoft
// ├── gunA
// │   └── scope
// └── mount
//     └── gunB
// pistol
const runnerItems = catalog(
  item("drone", ItemType.vehicle),
  item("autosoft", ItemType.software, "drone"),
  item("gunA", ItemType.weapon, "drone"),
  item("scope", ItemType.firearmAccessory, "gunA"),
  item("mount", ItemType.other, "drone"),
  item("gunB", ItemType.weapon, "mount"),
  item("pistol", ItemType.weapon),
)

const reach = (sourceId: string, scope?: EffectScope, items = runnerItems) =>
  getScopeRecipients({ sourceId, scope, items }).toSorted()

describe.concurrent("getScopeRecipients", () => {
  describe.concurrent("for an Item source", () => {
    it("reaches only the granting Item when the Scope is omitted", () => {
      // Arrange / Act / Assert
      expect(reach("autosoft")).toEqual(["autosoft"])
    })

    it("reaches only the granting Item when every Scope field is omitted", () => {
      // Arrange / Act / Assert
      expect(reach("autosoft", {})).toEqual(["autosoft"])
    })

    it.each<[string, EffectScope, string[]]>([
      ["self", { relativeTo: "self" }, ["autosoft"]],
      ["root", { relativeTo: "root" }, ["drone"]],
      ["parent", { relativeTo: "parent" }, ["drone"]],
      ["siblings", { relativeTo: "siblings" }, ["gunA", "mount"]],
      ["runner", { relativeTo: "runner" }, ["runner"]],
    ])("resolves relativeTo %s from the granting Item", (_name, scope, expected) => {
      // Arrange / Act / Assert
      expect(reach("autosoft", scope)).toEqual(expected)
    })

    it("resolves relativeTo children to the granting Item's direct children only", () => {
      // Arrange / Act / Assert
      expect(reach("drone", { relativeTo: "children" })).toEqual(["autosoft", "gunA", "mount"])
    })

    it("resolves root through every level of the tree", () => {
      // Arrange / Act / Assert
      expect(reach("gunB", { relativeTo: "root" })).toEqual(["drone"])
    })

    it("resolves a top-level Item's root to itself, and gives it no parent or siblings", () => {
      // Arrange / Act / Assert
      expect(reach("pistol", { relativeTo: "root" })).toEqual(["pistol"])
      expect(reach("pistol", { relativeTo: "parent" })).toEqual([])
      expect(reach("pistol", { relativeTo: "siblings" })).toEqual([])
    })

    it("treats an Item whose parent is missing from the catalog as top-level", () => {
      // Arrange
      const items = catalog(item("orphan", ItemType.other, "missing"))

      // Act / Assert
      expect(reach("orphan", { relativeTo: "parent" }, items)).toEqual([])
      expect(reach("orphan", { relativeTo: "root" }, items)).toEqual(["orphan"])
    })

    it("widens with relation ancestors to the starting position and every Item above it", () => {
      // Arrange / Act / Assert
      expect(reach("gunB", { relativeTo: "self", relation: "ancestors" })).toEqual(["drone", "gunB", "mount"])
    })

    it("widens with relation descendants to the starting position and every Item below it", () => {
      // Arrange / Act / Assert
      expect(reach("autosoft", { relativeTo: "parent", relation: "descendants" }))
        .toEqual(["autosoft", "drone", "gunA", "gunB", "mount", "scope"])
    })

    it("widens each starting position when relativeTo reaches several", () => {
      // Arrange / Act / Assert
      expect(reach("autosoft", { relativeTo: "siblings", relation: "descendants" }))
        .toEqual(["gunA", "gunB", "mount", "scope"])
    })

    it("narrows to a single itemType", () => {
      // Arrange / Act / Assert
      expect(reach("drone", { relativeTo: "children", itemType: ItemType.weapon })).toEqual(["gunA"])
    })

    it("narrows to any of several itemTypes", () => {
      // Arrange / Act / Assert
      expect(reach("drone", {
        relativeTo: "self",
        relation: "descendants",
        itemType: [ItemType.weapon, ItemType.firearmAccessory],
      })).toEqual(["gunA", "gunB", "scope"])
    })

    it("reaches only the weapons mounted on the same drone as a granting autosoft", () => {
      // Arrange
      const scope: EffectScope = { relativeTo: "root", relation: "descendants", itemType: ItemType.weapon }

      // Act
      const recipients = reach("autosoft", scope)

      // Assert
      expect(recipients).toEqual(["gunA", "gunB"])
      expect(recipients).not.toContain("pistol")
    })

    it("stops walking a tree whose links loop back on themselves", () => {
      // Arrange
      const items: ItemCatalog = {
        loopA: { ...item("loopA", ItemType.other, "loopB"), items: { parentId: "loopB", childIds: ["loopB"] } },
        loopB: { ...item("loopB", ItemType.other, "loopA"), items: { parentId: "loopA", childIds: ["loopA"] } },
      }

      // Act / Assert
      expect(reach("loopA", { relativeTo: "self", relation: "ancestors" }, items)).toEqual(["loopA", "loopB"])
      expect(reach("loopA", { relativeTo: "self", relation: "descendants" }, items)).toEqual(["loopA", "loopB"])
    })
  })

  describe.concurrent("for a source that isn't an Item", () => {
    it("reaches the Runner when the Scope is omitted", () => {
      // Arrange / Act / Assert
      expect(reach("quality")).toEqual(["runner"])
    })

    it.each<EffectScope>([
      { relativeTo: "self" },
      { relativeTo: "root", relation: "descendants" },
      { relativeTo: "children", itemType: ItemType.weapon },
    ])("reaches only the Runner, whatever the Scope says (%o)", (scope) => {
      // Arrange / Act / Assert
      expect(reach("quality", scope)).toEqual(["runner"])
    })
  })
})
