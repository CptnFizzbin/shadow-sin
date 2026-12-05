import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { EntityData } from "#data/entities/entityData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { ItemData } from "#data/items/itemData.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import type { EntityMatrixData, EntityMatrixPresence, MatrixNodeData, MatrixWireless } from "#data/matrix/matrixNodeData.ts"
import { getDefaultMatrixPresence } from "#data/matrix/matrixPresenceDefaults.ts"
import { NodeType } from "#data/matrix/nodeType.ts"

/** The four attributes every Matrix node has, whatever Entity presents it. */
const matrixAttributeKeys = [
  AttributeKey.system,
  AttributeKey.firewall,
  AttributeKey.response,
  AttributeKey.signal,
] as const

export type MatrixAttributeKey = typeof matrixAttributeKeys[number]

/** The value a Matrix attribute takes when nothing sets it and there's no Rating to fall back to. */
const defaultMatrixAttribute = 1

/** Any Entity, with the optional Rating its node falls back to. */
type MatrixEntity = EntityData & Partial<EntityWithRating>

/**
 * Looks up the Entity `entity` is attached to, or `undefined` for a top-level Entity.
 */
export type GetParentEntity = (entity: EntityData) => MatrixEntity | undefined

const inheritsNode = Symbol("inheritsNode")

const getNodeId = (entity: EntityData): string => `${entity.id}:matrix`

const isAttachedEntity = (entity: EntityData): boolean =>
  "items" in entity && (entity as ItemData).items.parentId !== null

const isMatrixNodeEntity = (entity: EntityData): entity is MatrixNodeData => entity.kind === EntityKind.matrixNode

/**
 * The node `entity` presents itself, ignoring its ancestors: a {@link MatrixNodeData}, `null` when
 * it has none, or {@link inheritsNode} when it takes its nearest ancestor's node.
 *
 * @param entity - the Entity whose own node to resolve
 * @param isAttached - whether `entity` is attached to a parent, which makes an unset `matrix` inherit when its type has a node
 * @returns the node, `null`, or {@link inheritsNode}
 */
function resolveOwnNode(entity: MatrixEntity, isAttached: boolean): MatrixNodeData | null | typeof inheritsNode {
  if (isMatrixNodeEntity(entity)) return entity

  const typeDefault = getDefaultMatrixPresence(entity)
  const presence = entity.matrix ?? typeDefault
  if (presence === false) return null
  if (presence === "inherit") return inheritsNode
  if (entity.matrix === undefined && isAttached) return inheritsNode

  return buildNode(entity, withTypeDefault(typeDefault, presence === true ? {} : presence))
}

/** Lays the parts of a node `typeDefault` sets underneath the ones the Entity sets itself. */
function withTypeDefault(typeDefault: EntityMatrixPresence, presence: EntityMatrixData): EntityMatrixData {
  if (typeof typeDefault !== "object") return presence
  return {
    ...typeDefault,
    ...presence,
    attributes: { ...typeDefault.attributes, ...presence.attributes },
  }
}

function buildNode(entity: MatrixEntity, presence: EntityMatrixData): MatrixNodeData {
  const rating = presence.rating ?? entity.rating
  const parentAttributes = "attributes" in entity
    ? entity.attributes as Partial<Record<AttributeKey, number>>
    : {}

  const attributes: Partial<Record<AttributeKey, number>> = { ...presence.attributes }
  for (const key of matrixAttributeKeys) {
    attributes[key] = parentAttributes[key] ?? presence.attributes?.[key] ?? rating ?? defaultMatrixAttribute
  }

  return {
    kind: EntityKind.matrixNode,
    id: getNodeId(entity),
    name: presence.name ?? entity.name,
    description: presence.description,
    source: presence.source ?? entity.source,
    effects: presence.effects,
    rating,
    nodeType: presence.nodeType ?? NodeType.general,
    wireless: presence.wireless,
    attributes,
  }
}

/**
 * A {@link GetParentEntity} that looks each Entity's parent up in `items`.
 *
 * @param items - the Items to look parents up in
 * @returns a lookup giving the Item an Entity is attached to, or `undefined` for a top-level Item
 */
const getParentInCatalog = (items: ItemCatalog): GetParentEntity => (entity) => {
  const parentId = items[entity.id]?.items.parentId
  return parentId ? items[parentId] : undefined
}

const resolveNode = (entity: MatrixEntity, getParent: GetParentEntity): MatrixNodeData | null => {
  let parent = getParent(entity)
  const ownNode = resolveOwnNode(entity, parent !== undefined)
  if (ownNode !== inheritsNode) return ownNode

  // Stops a corrupt attachment loop from walking forever.
  const visited = new Set<string>([entity.id])
  while (parent !== undefined && !visited.has(parent.id)) {
    visited.add(parent.id)
    const grandparent = getParent(parent)
    const ancestorNode = resolveOwnNode(parent, grandparent !== undefined)
    if (ancestorNode !== null && ancestorNode !== inheritsNode) return ancestorNode
    parent = grandparent
  }

  return null
}

export const MatrixNodeFormulas = {
  /**
   * The id of the node `entity` presents itself (rather than inherits).
   *
   * @param entity - an Entity other than a Known Node, which keeps its own id
   * @returns the node's id
   */
  getNodeId,

  /**
   * The Matrix node `entity` presents. Its type's default presence fills in any part of the node
   * its own `matrix` field leaves out; a name, source or Rating neither sets comes from the Entity,
   * and effects and description never do. A Known Node is its own node. An Entity whose node
   * inherits — an attached Item that sets no `matrix` of its own and whose type has a node by default, any
   * Entity whose `matrix` is `"inherit"`, or one whose `matrix` is unset and whose type defaults to
   * `"inherit"` — gets the node of its nearest ancestor that has one, skipping ancestors
   * with none.
   *
   * Each Matrix attribute comes from the first of: the Entity's own `attributes`, its
   * `matrix.attributes`, its type's default attributes, the node's Rating, then 1.
   *
   * @param entity - the Entity whose node to resolve
   * @param getParent - looks up the Entity each Entity is attached to
   * @returns the node, with `id` `${entity.id}:matrix` for a node an Entity presents, or `null` when
   *   neither `entity` nor any ancestor it inherits from has one
   */
  resolveNode,

  getParentInCatalog,

  /**
   * Every node the Items in `items` present themselves, each listed once: an Item that inherits an
   * ancestor's node adds nothing of its own.
   *
   * @param items - the Items to collect nodes from
   * @returns the nodes, in the order of `items`
   */
  resolveItemNodes: (items: ItemCatalog): MatrixNodeData[] => {
    const getParent = getParentInCatalog(items)
    return Object.values(items).flatMap((item) => {
      const ownNode = resolveOwnNode(item, getParent(item) !== undefined)
      return ownNode === null || ownNode === inheritsNode ? [] : [ownNode]
    })
  },

  /**
   * One of a node's Matrix attributes: its own value, else its Rating, else 1.
   *
   * @param node - a resolved node, such as a Known Node or {@link MatrixNodeFormulas.resolveNode}'s result
   * @param key - the Matrix attribute to read
   * @returns the attribute's value
   */
  getAttribute: (node: MatrixNodeData, key: MatrixAttributeKey): number =>
    node.attributes[key] ?? node.rating ?? defaultMatrixAttribute,

  /**
   * How many Programs `node` can run before it slows down: its System rating for a General node,
   * three times that for a Nexus.
   *
   * @param node - a resolved node
   * @returns the Processor Limit
   */
  getProcessorLimit: (node: MatrixNodeData): number => {
    const system = MatrixNodeFormulas.getAttribute(node, AttributeKey.system)
    return node.nodeType === NodeType.nexus ? system * 3 : system
  },

  /**
   * The Response `node` has while running `runningProgramCount` Programs: its base Response, less 1
   * for every full multiple of its Processor Limit reached. Never below 0.
   *
   * @param node - a resolved node
   * @param runningProgramCount - how many Programs are Running on `node`
   * @returns the penalized Response
   */
  getEffectiveResponse: (node: MatrixNodeData, runningProgramCount: number): number => {
    const processorLimit = MatrixNodeFormulas.getProcessorLimit(node)
    const penalty = processorLimit > 0 ? Math.floor(runningProgramCount / processorLimit) : 0
    return Math.max(0, MatrixNodeFormulas.getAttribute(node, AttributeKey.response) - penalty)
  },

  /**
   * The wireless antenna setting of `entity`'s own node: what its `matrix` field stores, or else
   * what its type's default presence sets.
   *
   * @param entity - the Entity to read
   * @returns the setting, or `undefined` when neither sets one (the antenna is on) or the Entity
   *   has no node of its own to set it on
   */
  getOwnWireless: (entity: EntityData): MatrixWireless | undefined => {
    const { matrix } = entity
    if (matrix === false || matrix === "inherit") return undefined
    const own = typeof matrix === "object" ? matrix.wireless : undefined
    if (own !== undefined) return own
    // An attachment with no `matrix` of its own shares its ancestor's node, so its type's preset
    // antenna doesn't apply.
    if (matrix === undefined && isAttachedEntity(entity)) return undefined
    const typeDefault = getDefaultMatrixPresence(entity)
    return typeof typeDefault === "object" ? typeDefault.wireless : undefined
  },

  /**
   * Whether `node` can be reached wirelessly: its antenna is neither switched off nor removed.
   *
   * @param node - a resolved node
   * @returns `true` unless the node's `wireless` is `false` or `"removed"`
   */
  isReachable: (node: MatrixNodeData): boolean => node.wireless === undefined || node.wireless === true,

  isMatrixAttribute: (key: AttributeKey): key is MatrixAttributeKey =>
    (matrixAttributeKeys as readonly AttributeKey[]).includes(key),
}
