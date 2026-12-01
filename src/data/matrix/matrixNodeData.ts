import { z } from "zod"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { EntityData } from "#data/entities/entityData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityWithAttrs } from "#data/entities/traits/entityWithAttrs.ts"
import { GameEffectDataSchema } from "#data/gameEffects/gameEffectData.ts"
import { SourceDataSchema } from "#data/source/sourceData.ts"

import { NodeType } from "./nodeType.ts"

/**
 * A node's wireless antenna: `true` when the node is reachable wirelessly, `false` while the antenna
 * is switched off, and `"removed"` once it has been taken out for good.
 */
export type MatrixWireless = boolean | "removed"

/**
 * A Node (Matrix Entity) — a corp server, a security system, or the node a piece of gear
 * presents. A Known Node stores one whole; any other Entity stores only the parts it sets in its own `matrix`
 * field (see {@link EntityMatrixData}). See GLOSSARY.md's **Node** and **Known Node** glossary
 * entries.
 */
export interface MatrixNodeData extends EntityData, EntityWithAttrs {
  kind: EntityKind.matrixNode
  nodeType: NodeType
  /** The node's wireless antenna. Unset is treated as `true`. */
  wireless?: MatrixWireless
  /** A node can't present a node of its own. */
  matrix?: never
}

/**
 * The parts of a {@link MatrixNodeData} an Entity sets on its own `matrix` field. When the node is
 * resolved, a missing name, source or Rating comes from the Entity; effects and description never
 * do, and Node Type defaults to general.
 */
export type EntityMatrixData = Partial<Omit<MatrixNodeData, "kind" | "id" | "matrix">>

/**
 * An Entity's `matrix` field. Unset means its type's default — see `getDefaultMatrixPresence`, which
 * also covers attached Items.
 * - `false`: the Entity has no Matrix node.
 * - `true`: the Entity has a node of its own: the parts its type presets, the rest from the Entity; the same as `{}`.
 * - `"inherit"`: the Entity uses the node of its nearest ancestor that has one.
 * - an object: the Entity has a node, and the object sets the parts that differ from the Entity.
 */
export type EntityMatrixPresence = boolean | "inherit" | EntityMatrixData

const matrixAttributesSchema = z.partialRecord(z.nativeEnum(AttributeKey), z.number())

export const MatrixNodeDataSchema = z.object({
  kind: z.literal(EntityKind.matrixNode),
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  attributes: matrixAttributesSchema,
  nodeType: z.nativeEnum(NodeType),
  wireless: z.union([z.boolean(), z.literal("removed")]).optional(),
  rating: z.number().optional(),
  description: z.string().optional(),
  source: SourceDataSchema.optional(),
  effects: z.array(GameEffectDataSchema).optional(),
}) satisfies z.ZodType<MatrixNodeData>

/** Validates an Entity's `matrix` field (see {@link EntityMatrixPresence}). */
export const EntityMatrixPresenceSchema = z.union([
  z.boolean(),
  z.literal("inherit"),
  MatrixNodeDataSchema.omit({ kind: true, id: true }).partial(),
]) satisfies z.ZodType<EntityMatrixPresence>

export function isMatrixNode(obj: object): obj is MatrixNodeData {
  return MatrixNodeDataSchema.safeParse(obj).success
}
