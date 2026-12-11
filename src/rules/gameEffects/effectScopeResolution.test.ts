import { describe, expect, it } from "vitest"

import type { EffectScope } from "#data/gameEffects/effectScope.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { createItem, createItemMap } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"

import { effectScopeReaches } from "./effectScopeResolution.ts"

type TreeSpec = { name: string, itemType: ItemType, children?: TreeSpec[] }

/** Builds Items from a nested spec, wiring `parentId`/`childIds` at every depth. */
function buildItems(specs: TreeSpec[]): Record<string, ItemData> {
  const built: ItemData[] = []
  const build = (spec: TreeSpec, parentId: string | null): ItemData => {
    const [item] = createItem({ name: spec.name, itemType: spec.itemType } as Omit<ItemData, "id" | "items" | "kind">)
    const children = (spec.children ?? []).map((child) => build(child, item.id))
    const wired: ItemData = { ...item, items: { parentId, childIds: children.map((child) => child.id) } }
    built.push(wired)
    return wired
  }
  specs.forEach((spec) => build(spec, null))
  return createItemMap(built)
}

/**
 * root ─┬─ parent ─┬─ self ── grandchild
 *       │          └─ sibling
 *       └─ uncle
 * other (a separate top-level Item)
 */
function makeTree() {
  const items = buildItems([
    {
      name: "root",
      itemType: ItemType.vehicle,
      children: [
        {
          name: "parent",
          itemType: ItemType.other,
          children: [
            { name: "self", itemType: ItemType.weapon, children: [{ name: "grandchild", itemType: ItemType.weapon }] },
            { name: "sibling", itemType: ItemType.armor },
          ],
        },
        { name: "uncle", itemType: ItemType.weapon },
      ],
    },
    { name: "other", itemType: ItemType.weapon },
  ])
  const ids = Object.fromEntries(Object.values(items).map((item) => [item.name, item.id]))
  const reached = (scope: EffectScope | undefined, sourceName = "self") =>
    [...Object.keys(ids), "runner"].filter((name) =>
      effectScopeReaches(items, ids[sourceName], scope, name === "runner" ? "runner" : ids[name]))
  return { items, ids, reached }
}

describe("effectScopeReaches", () => {
  it("defaults an Item source to itself", () => {
    // Arrange
    const { reached } = makeTree()

    // Act / Assert
    expect(reached(undefined)).toEqual(["self"])
    expect(reached({})).toEqual(["self"])
  })

  it.each<[string, EffectScope, string[]]>([
    ["self", { relativeTo: "self" }, ["self"]],
    ["root", { relativeTo: "root" }, ["root"]],
    ["parent", { relativeTo: "parent" }, ["parent"]],
    ["children", { relativeTo: "children" }, ["grandchild"]],
    ["siblings", { relativeTo: "siblings" }, ["sibling"]],
    ["runner", { relativeTo: "runner" }, ["runner"]],
  ])("resolves relativeTo %s", (_name, scope, expected) => {
    // Arrange
    const { reached } = makeTree()

    // Act
    const result = reached(scope)

    // Assert
    expect(result.toSorted()).toEqual(expected.toSorted())
  })

  it("resolves root to the Item itself when it has no parent", () => {
    // Arrange
    const { reached } = makeTree()

    // Act
    const result = reached({ relativeTo: "root" }, "other")

    // Assert
    expect(result).toEqual(["other"])
  })

  it("resolves parent to nothing for a top-level Item", () => {
    // Arrange
    const { reached } = makeTree()

    // Act
    const result = reached({ relativeTo: "parent" }, "root")

    // Assert
    expect(result).toEqual([])
  })

  it.each<[string, EffectScope, string[]]>([
    ["self ancestors", { relativeTo: "self", relation: "ancestors" }, ["self", "parent", "root"]],
    ["self descendants", { relativeTo: "self", relation: "descendants" }, ["self", "grandchild"]],
    ["parent descendants", { relativeTo: "parent", relation: "descendants" }, ["parent", "self", "sibling", "grandchild"]],
    ["parent ancestors", { relativeTo: "parent", relation: "ancestors" }, ["parent", "root"]],
    ["root descendants", { relativeTo: "root", relation: "descendants" }, ["root", "parent", "self", "sibling", "grandchild", "uncle"]],
    ["children descendants", { relativeTo: "children", relation: "descendants" }, ["grandchild"]],
    ["siblings descendants", { relativeTo: "siblings", relation: "descendants" }, ["sibling"]],
    ["siblings ancestors", { relativeTo: "siblings", relation: "ancestors" }, ["sibling", "parent", "root"]],
    ["runner ancestors", { relativeTo: "runner", relation: "ancestors" }, ["runner"]],
    ["runner descendants", { relativeTo: "runner", relation: "descendants" }, ["runner", "root", "parent", "self", "sibling", "grandchild", "uncle", "other"]],
  ])("applies the relation: %s", (_name, scope, expected) => {
    // Arrange
    const { reached } = makeTree()

    // Act
    const result = reached(scope)

    // Assert
    expect(result.toSorted()).toEqual(expected.toSorted())
  })

  it("filters by a single itemType", () => {
    // Arrange
    const { reached } = makeTree()

    // Act
    const result = reached({ relativeTo: "root", relation: "descendants", itemType: ItemType.weapon })

    // Assert
    expect(result.toSorted()).toEqual(["grandchild", "self", "uncle"])
  })

  it("filters by several itemTypes", () => {
    // Arrange
    const { reached } = makeTree()

    // Act
    const result = reached({ relativeTo: "root", relation: "descendants", itemType: [ItemType.armor, ItemType.vehicle] })

    // Assert
    expect(result.toSorted()).toEqual(["root", "sibling"])
  })

  it("never lets an itemType-narrowed effect reach the Runner", () => {
    // Arrange
    const { reached } = makeTree()

    // Act
    const result = reached({ relativeTo: "runner", relation: "descendants", itemType: ItemType.weapon })

    // Assert
    expect(result).not.toContain("runner")
    expect(result.toSorted()).toEqual(["grandchild", "other", "self", "uncle"])
  })

  it("restricts a non-Item source to the Runner whatever its relativeTo says", () => {
    // Arrange
    const { items, ids } = makeTree()

    // Act
    const reachesRunner = effectScopeReaches(items, "quality-id", { relativeTo: "self" }, "runner")
    const reachesItem = effectScopeReaches(items, "quality-id", { relativeTo: "self" }, ids.self)

    // Assert
    expect(reachesRunner).toBe(true)
    expect(reachesItem).toBe(false)
  })

  it("defaults a non-Item source to the Runner", () => {
    // Arrange
    const { items, ids } = makeTree()

    // Act / Assert
    expect(effectScopeReaches(items, "spell-id", undefined, "runner")).toBe(true)
    expect(effectScopeReaches(items, "spell-id", undefined, ids.self)).toBe(false)
  })

  it("reaches nothing for an unknown target Item", () => {
    // Arrange
    const { items, ids } = makeTree()

    // Act
    const result = effectScopeReaches(items, ids.self, { relativeTo: "root", relation: "descendants" }, "missing")

    // Assert
    expect(result).toBe(false)
  })

  it("lets a drone's autosoft bonus only the weapons mounted on that same drone", () => {
    // Arrange
    const items = buildItems([
      {
        name: "drone",
        itemType: ItemType.vehicle,
        children: [
          { name: "autosoft", itemType: ItemType.program },
          { name: "mounted", itemType: ItemType.weapon },
        ],
      },
      { name: "otherDrone", itemType: ItemType.vehicle, children: [{ name: "otherWeapon", itemType: ItemType.weapon }] },
      { name: "carried", itemType: ItemType.weapon },
    ])
    const autosoftId = Object.values(items).find((item) => item.name === "autosoft")!.id
    const scope: EffectScope = { relativeTo: "root", relation: "descendants", itemType: ItemType.weapon }

    // Act
    const reachedNames = Object.values(items)
      .filter((item) => effectScopeReaches(items, autosoftId, scope, item.id))
      .map((item) => item.name)

    // Assert
    expect(reachedNames).toEqual(["mounted"])
  })
})
