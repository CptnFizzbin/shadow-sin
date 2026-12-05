import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { EntityData } from "#data/entities/entityData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { MatrixNodeData } from "#data/matrix/matrixNodeData.ts"
import { NodeType } from "#data/matrix/nodeType.ts"

import type { GetParentEntity } from "./matrixNodeFormulas.ts"
import { MatrixNodeFormulas } from "./matrixNodeFormulas.ts"

type TestEntity = EntityData & Partial<EntityWithRating> & {
  itemType?: ItemType
  parentId?: string
  attributes?: Partial<Record<AttributeKey, number>>
}

const makeItem = (overrides: Partial<TestEntity> & { id: string }): TestEntity => ({
  kind: EntityKind.item,
  name: `Item ${overrides.id}`,
  itemType: ItemType.device,
  ...overrides,
})

const parentLookup = (...entities: TestEntity[]): GetParentEntity => {
  const byId = new Map(entities.map((entity) => [entity.id, entity]))
  return (entity) => {
    const parentId = byId.get(entity.id)?.parentId
    return parentId === undefined ? undefined : byId.get(parentId)
  }
}

const makeNode = (overrides: Partial<MatrixNodeData>): MatrixNodeData => ({
  kind: EntityKind.matrixNode,
  id: "node",
  name: "Node",
  nodeType: NodeType.general,
  attributes: {},
  ...overrides,
})

const noParent: GetParentEntity = () => undefined

describe.concurrent("MatrixNodeFormulas.resolveNode", () => {
  it("resolves a Known Node to itself", () => {
    // Arrange
    const knownNode: MatrixNodeData = {
      kind: EntityKind.matrixNode,
      id: "node-1",
      name: "Corp Host",
      nodeType: NodeType.nexus,
      attributes: { system: 6 },
    }

    // Act
    const node = MatrixNodeFormulas.resolveNode(knownNode, noParent)

    // Assert
    expect(node).toBe(knownNode)
  })

  it("gives an Item's node the id `${itemId}:matrix`", () => {
    // Arrange
    const commlink = makeItem({ id: "commlink" })

    // Act
    const node = MatrixNodeFormulas.resolveNode(commlink, noParent)

    // Assert
    expect(node?.id).toBe("commlink:matrix")
    expect(node?.kind).toBe(EntityKind.matrixNode)
  })

  it("resolves an unset matrix the same as an empty one", () => {
    // Arrange
    const unset = makeItem({ id: "item", rating: 3 })
    const empty = makeItem({ id: "item", rating: 3, matrix: {} })

    // Act
    const unsetNode = MatrixNodeFormulas.resolveNode(unset, noParent)
    const emptyNode = MatrixNodeFormulas.resolveNode(empty, noParent)

    // Assert
    expect(unsetNode).toEqual(emptyNode)
  })

  it("resolves matrix: false to no node", () => {
    // Arrange
    const item = makeItem({ id: "item", matrix: false })

    // Act
    const node = MatrixNodeFormulas.resolveNode(item, noParent)

    // Assert
    expect(node).toBeNull()
  })

  it("resolves an off-by-default kind with no matrix to no node", () => {
    // Arrange
    const spell: TestEntity = { kind: EntityKind.spell, id: "spell", name: "Stunbolt" }

    // Act
    const node = MatrixNodeFormulas.resolveNode(spell, noParent)

    // Assert
    expect(node).toBeNull()
  })

  it("resolves an off-by-default Item type with no matrix to no node", () => {
    // Arrange
    const focus = makeItem({ id: "focus", itemType: ItemType.magical })

    // Act
    const node = MatrixNodeFormulas.resolveNode(focus, noParent)

    // Assert
    expect(node).toBeNull()
  })

  it.for([
    ItemType.program,
    ItemType.license,
    ItemType.sin,
    ItemType.armor,
    ItemType.software,
    ItemType.consumable,
    ItemType.firearmAccessory,
  ])("resolves a %s Item with no matrix to no node", (itemType) => {
    // Arrange
    const item = makeItem({ id: "item", itemType })

    // Act
    const node = MatrixNodeFormulas.resolveNode(item, noParent)

    // Assert
    expect(node).toBeNull()
  })

  it("gives a Credstick its type's default node", () => {
    // Arrange
    const credstick = makeItem({ id: "stick", itemType: ItemType.credstick })

    // Act
    const node = MatrixNodeFormulas.resolveNode(credstick, noParent)

    // Assert
    expect(node).toMatchObject({ wireless: false })
    expect(node?.attributes).toMatchObject({ [AttributeKey.system]: 1, [AttributeKey.firewall]: 6 })
  })

  it("lays a Credstick's own matrix over its type's default node", () => {
    // Arrange
    const credstick = makeItem({ id: "stick", itemType: ItemType.credstick, matrix: { attributes: { [AttributeKey.system]: 3 } } })

    // Act
    const node = MatrixNodeFormulas.resolveNode(credstick, noParent)

    // Assert
    expect(node?.attributes).toMatchObject({ [AttributeKey.system]: 3, [AttributeKey.firewall]: 6 })
  })

  it("gives an attached Firearm Accessory its parent's node", () => {
    // Arrange
    const gun = makeItem({ id: "gun", itemType: ItemType.weapon })
    const smartlink = makeItem({ id: "smartlink", itemType: ItemType.firearmAccessory, parentId: "gun" })

    // Act
    const node = MatrixNodeFormulas.resolveNode(smartlink, parentLookup(gun, smartlink))

    // Assert
    expect(node?.id).toBe("gun:matrix")
  })

  it("gives an off-by-default Item type a node once its matrix is set", () => {
    // Arrange
    const focus = makeItem({ id: "focus", itemType: ItemType.magical, matrix: {} })

    // Act
    const node = MatrixNodeFormulas.resolveNode(focus, noParent)

    // Assert
    expect(node?.id).toBe("focus:matrix")
  })

  it("fills name, source and rating from the Entity, and defaults the node type to general", () => {
    // Arrange
    const item = makeItem({ id: "item", name: "Hermes Ikon", rating: 4, source: { book: "SR4A", page: 0 } })

    // Act
    const node = MatrixNodeFormulas.resolveNode(item, noParent)

    // Assert
    expect(node).toMatchObject({ name: "Hermes Ikon", rating: 4, source: item.source, nodeType: NodeType.general })
  })

  it("prefers the matrix field's own name, rating and node type over the Entity's", () => {
    // Arrange
    const item = makeItem({ id: "item", name: "Box", rating: 2, matrix: { name: "PAN", rating: 5, nodeType: NodeType.nexus } })

    // Act
    const node = MatrixNodeFormulas.resolveNode(item, noParent)

    // Assert
    expect(node).toMatchObject({ name: "PAN", rating: 5, nodeType: NodeType.nexus })
  })

  describe.concurrent("wireless", () => {
    it.each([false, "removed"] as const)("takes wireless %o from the matrix field", (wireless) => {
      // Arrange
      const item = makeItem({ id: "item", matrix: { wireless } })

      // Act
      const node = MatrixNodeFormulas.resolveNode(item, noParent)

      // Assert
      expect(node?.wireless).toBe(wireless)
    })

    it("leaves wireless unset when the matrix field doesn't set it", () => {
      // Arrange
      const item = makeItem({ id: "item", matrix: true })

      // Act
      const node = MatrixNodeFormulas.resolveNode(item, noParent)

      // Assert
      expect(node?.wireless).toBeUndefined()
    })
  })

  it("takes effects only from the matrix field, never from the Entity", () => {
    // Arrange
    const nodeEffect = { type: "nodeEffect", value: 2 }
    const item = makeItem({ id: "item", effects: [{ type: "itemEffect", value: 1 }], matrix: { effects: [nodeEffect] } })

    // Act
    const node = MatrixNodeFormulas.resolveNode(item, noParent)

    // Assert
    expect(node?.effects).toEqual([nodeEffect])
  })

  describe.concurrent("Matrix attribute priority", () => {
    it("uses the Entity's own attributes first", () => {
      // Arrange
      const agent = makeItem({
        id: "agent",
        rating: 3,
        attributes: { response: 6 },
        matrix: { attributes: { response: 5 } },
      })

      // Act
      const node = MatrixNodeFormulas.resolveNode(agent, noParent)

      // Assert
      expect(node?.attributes[AttributeKey.response]).toBe(6)
    })

    it("uses matrix.attributes when the Entity has none", () => {
      // Arrange
      const item = makeItem({ id: "item", rating: 3, matrix: { attributes: { response: 5 } } })

      // Act
      const node = MatrixNodeFormulas.resolveNode(item, noParent)

      // Assert
      expect(node?.attributes[AttributeKey.response]).toBe(5)
    })

    it("falls back to the node's Rating", () => {
      // Arrange
      const item = makeItem({ id: "item", rating: 3 })

      // Act
      const node = MatrixNodeFormulas.resolveNode(item, noParent)

      // Assert
      expect(node?.attributes).toMatchObject({ system: 3, firewall: 3, response: 3, signal: 3 })
    })

    it("falls back to 1 with no Rating", () => {
      // Arrange
      const item = makeItem({ id: "item" })

      // Act
      const node = MatrixNodeFormulas.resolveNode(item, noParent)

      // Assert
      expect(node?.attributes).toMatchObject({ system: 1, firewall: 1, response: 1, signal: 1 })
    })
  })

  describe.concurrent("inheriting", () => {
    it("gives an attached Item with no matrix its parent's node", () => {
      // Arrange
      const commlink = makeItem({ id: "commlink", rating: 4 })
      const smartlink = makeItem({ id: "smartlink", itemType: ItemType.weapon, parentId: "commlink" })
      const getParent = parentLookup(commlink, smartlink)

      // Act
      const node = MatrixNodeFormulas.resolveNode(smartlink, getParent)

      // Assert
      expect(node?.id).toBe("commlink:matrix")
      expect(node?.attributes[AttributeKey.system]).toBe(4)
    })

    it("gives an attached Item with its own matrix its own node", () => {
      // Arrange
      const commlink = makeItem({ id: "commlink" })
      const accessory = makeItem({ id: "accessory", parentId: "commlink", matrix: {} })
      const getParent = parentLookup(commlink, accessory)

      // Act
      const node = MatrixNodeFormulas.resolveNode(accessory, getParent)

      // Assert
      expect(node?.id).toBe("accessory:matrix")
    })

    it("gives an off-by-default Item set to inherit its parent's node", () => {
      // Arrange
      const commlink = makeItem({ id: "commlink", rating: 4 })
      const child = makeItem({ id: "child", itemType: ItemType.program, parentId: "commlink", matrix: "inherit" })
      const getParent = parentLookup(commlink, child)

      // Act
      const node = MatrixNodeFormulas.resolveNode(child, getParent)

      // Assert
      expect(node?.id).toBe("commlink:matrix")
      expect(node?.attributes[AttributeKey.system]).toBe(4)
    })

    it("skips ancestors with no node of their own", () => {
      // Arrange
      const commlink = makeItem({ id: "commlink" })
      const offline = makeItem({ id: "offline", parentId: "commlink", matrix: false })
      const focus = makeItem({ id: "focus", itemType: ItemType.magical, parentId: "offline" })
      const child = makeItem({ id: "child", parentId: "focus", matrix: "inherit" })
      const getParent = parentLookup(commlink, offline, focus, child)

      // Act
      const node = MatrixNodeFormulas.resolveNode(child, getParent)

      // Assert
      expect(node?.id).toBe("commlink:matrix")
    })

    it("resolves to no node when no ancestor has one", () => {
      // Arrange
      const offline = makeItem({ id: "offline", matrix: false })
      const child = makeItem({ id: "child", parentId: "offline" })
      const getParent = parentLookup(offline, child)

      // Act
      const node = MatrixNodeFormulas.resolveNode(child, getParent)

      // Assert
      expect(node).toBeNull()
    })

    it("resolves a top-level Item set to inherit to no node", () => {
      // Arrange
      const item = makeItem({ id: "item", matrix: "inherit" })

      // Act
      const node = MatrixNodeFormulas.resolveNode(item, noParent)

      // Assert
      expect(node).toBeNull()
    })

    it("gives an attached off-by-default Item no node rather than inheriting", () => {
      // Arrange
      const commlink = makeItem({ id: "commlink" })
      const focus = makeItem({ id: "focus", itemType: ItemType.magical, parentId: "commlink" })
      const getParent = parentLookup(commlink, focus)

      // Act
      const node = MatrixNodeFormulas.resolveNode(focus, getParent)

      // Assert
      expect(node).toBeNull()
    })
  })
})

describe.concurrent("MatrixNodeFormulas.getOwnWireless", () => {
  it.each([
    [undefined, undefined],
    [true, undefined],
    ["inherit", undefined],
    [{ rating: 2 }, undefined],
    [{ wireless: false }, false],
    [{ wireless: "removed" }, "removed"],
  ] as const)("reads matrix=%o as %o", (matrix, expected) => {
    // Arrange
    const item = makeItem({ id: "item", matrix })

    // Act
    const result = MatrixNodeFormulas.getOwnWireless(item)

    // Assert
    expect(result).toBe(expected)
  })

  it("reads a top-level Credstick's preset antenna", () => {
    // Arrange
    const credstick = { ...makeItem({ id: "stick", itemType: ItemType.credstick }), items: { parentId: null, childIds: [] } }

    // Act
    const result = MatrixNodeFormulas.getOwnWireless(credstick)

    // Assert
    expect(result).toBe(false)
  })

  it("ignores the preset antenna of an attached Credstick that shares its parent's node", () => {
    // Arrange
    const credstick = { ...makeItem({ id: "stick", itemType: ItemType.credstick }), items: { parentId: "wallet", childIds: [] } }

    // Act
    const result = MatrixNodeFormulas.getOwnWireless(credstick)

    // Assert
    expect(result).toBeUndefined()
  })
})

describe.concurrent("MatrixNodeFormulas.isReachable", () => {
  it.each([
    [undefined, true],
    [true, true],
    [false, false],
    ["removed", false],
  ] as const)("treats wireless %o as reachable: %s", (wireless, expected) => {
    // Arrange
    const node = MatrixNodeFormulas.resolveNode(makeItem({ id: "item", matrix: { wireless } }), noParent)

    // Act
    const result = node !== null && MatrixNodeFormulas.isReachable(node)

    // Assert
    expect(result).toBe(expected)
  })
})

describe.concurrent("MatrixNodeFormulas.resolveItemNodes", () => {
  const makeCatalogItem = (id: string, parentId: string | null, overrides: Partial<ItemData> = {}): ItemData => ({
    kind: EntityKind.item,
    id,
    name: `Item ${id}`,
    itemType: ItemType.device,
    items: { parentId, childIds: [] },
    ...overrides,
  })

  it("lists each node an Item presents itself, skipping Items that inherit or have none", () => {
    // Arrange
    const items = Object.fromEntries([
      makeCatalogItem("commlink", null),
      makeCatalogItem("accessory", "commlink"),
      makeCatalogItem("linked", "commlink", { matrix: {} }),
      makeCatalogItem("offline", null, { matrix: false }),
    ].map((item) => [item.id, item]))

    // Act
    const nodes = MatrixNodeFormulas.resolveItemNodes(items)

    // Assert
    expect(nodes.map(({ id }) => id)).toEqual(["commlink:matrix", "linked:matrix"])
  })
})

describe.concurrent("MatrixNodeFormulas.getAttribute", () => {
  it("reads the node's own value", () => {
    // Arrange
    const node = makeNode({ rating: 2, attributes: { firewall: 5 } })

    // Act
    const firewall = MatrixNodeFormulas.getAttribute(node, AttributeKey.firewall)

    // Assert
    expect(firewall).toBe(5)
  })

  it("falls back to the node's Rating", () => {
    // Arrange
    const node = makeNode({ rating: 2 })

    // Act
    const firewall = MatrixNodeFormulas.getAttribute(node, AttributeKey.firewall)

    // Assert
    expect(firewall).toBe(2)
  })

  it("falls back to 1 with no Rating", () => {
    // Arrange
    const node = makeNode({})

    // Act
    const firewall = MatrixNodeFormulas.getAttribute(node, AttributeKey.firewall)

    // Assert
    expect(firewall).toBe(1)
  })
})

describe.concurrent("MatrixNodeFormulas processor limit", () => {
  it("is the System rating for a General node", () => {
    // Arrange
    const node = makeNode({ nodeType: NodeType.general, attributes: { system: 4 } })

    // Act
    const limit = MatrixNodeFormulas.getProcessorLimit(node)

    // Assert
    expect(limit).toBe(4)
  })

  it("is three times the System rating for a Nexus", () => {
    // Arrange
    const node = makeNode({ nodeType: NodeType.nexus, attributes: { system: 4 } })

    // Act
    const limit = MatrixNodeFormulas.getProcessorLimit(node)

    // Assert
    expect(limit).toBe(12)
  })

  it.each([
    { running: 0, expected: 5 },
    { running: 2, expected: 5 },
    { running: 3, expected: 4 },
    { running: 5, expected: 4 },
    { running: 6, expected: 3 },
    { running: 9, expected: 2 },
    { running: 30, expected: 0 },
  ])("gives Response $expected with $running programs on a limit of 3", ({ running, expected }) => {
    // Arrange
    const node = makeNode({ attributes: { system: 3, response: 5 } })

    // Act
    const response = MatrixNodeFormulas.getEffectiveResponse(node, running)

    // Assert
    expect(response).toBe(expected)
  })
})
