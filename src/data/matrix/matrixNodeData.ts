import { z } from "zod"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { EntityData } from "#data/entities/entityData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityWithAttrs } from "#data/entities/traits/entityWithAttrs.ts"
import { GameEffectDataSchema } from "#data/gameEffects/gameEffectData.ts"
import { SourceDataSchema } from "#data/source/sourceData.ts"

import { NodeType } from "./nodeType.ts"

/**
 * A Node (Matrix Entity) — a corp server, a security system, or the node a piece of gear
 * presents. A Known Node stores one whole; any other Entity stores only the parts it sets in its own `matrix`
 * field (see {@link EntityMatrixData}). See GLOSSARY.md's **Node** and **Known Node** glossary
 * entries.
 */
export interface MatrixNodeData extends EntityData, EntityWithAttrs {
  kind: EntityKind.matrixNode
  nodeType: NodeType
  /** When `true`, the node has no stats of its own: it uses the nearest ancestor's node instead. */
  inherit?: boolean
  /** Whether the node is reachable wirelessly. Unset means the node doesn't say. */
  wireless?: boolean
  /** A node can't present a node of its own. */
  matrix?: never
}

/**
 * The parts of a {@link MatrixNodeData} an Entity sets on its own `matrix` field. When the node is
 * resolved, a missing name, source or Rating comes from the Entity; effects and description never
 * do, and Node Type defaults to general.
 */
export type EntityMatrixData = Partial<Omit<MatrixNodeData, "kind" | "id" | "matrix">>

const matrixAttributesSchema = z.partialRecord(z.nativeEnum(AttributeKey), z.number())

export const MatrixNodeDataSchema = z.object({
  kind: z.literal(EntityKind.matrixNode),
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  attributes: matrixAttributesSchema,
  nodeType: z.nativeEnum(NodeType),
  inherit: z.boolean().optional(),
  wireless: z.boolean().optional(),
  rating: z.number().optional(),
  description: z.string().optional(),
  source: SourceDataSchema.optional(),
  effects: z.array(GameEffectDataSchema).optional(),
}) satisfies z.ZodType<MatrixNodeData>

/** Validates an Entity's `matrix` field: `false`, or the parts of a node it sets itself. */
export const EntityMatrixDataSchema = z.union([
  z.literal(false),
  MatrixNodeDataSchema.omit({ kind: true, id: true }).partial(),
]) satisfies z.ZodType<false | EntityMatrixData>

export function isMatrixNode(obj: object): obj is MatrixNodeData {
  return MatrixNodeDataSchema.safeParse(obj).success
}
