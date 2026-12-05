import { z } from "zod"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import { entityOfSchema } from "#data/entities/traits/entityOf.ts"
import type { EntityWithAttrs } from "#data/entities/traits/entityWithAttrs.ts"
import { EntityWithAttrsSchema } from "#data/entities/traits/entityWithAttrs.ts"
import type { EntityWithEffects } from "#data/entities/traits/entityWithEffects.ts"
import { EntityWithEffectsSchema } from "#data/entities/traits/entityWithEffects.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import { EntityWithRatingSchema } from "#data/entities/traits/entityWithRating.ts"
import type { EntityWithSource } from "#data/entities/traits/entityWithSource.ts"
import { EntityWithSourceSchema } from "#data/entities/traits/entityWithSource.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"
import { EntityWithTextSchema } from "#data/entities/traits/entityWithText.ts"
import type { EntityWithWireless } from "#data/entities/traits/entityWithWireless.ts"
import { EntityWithWirelessSchema } from "#data/entities/traits/entityWithWireless.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"
import { typedAsSchema } from "#data/entities/traits/typedAs.ts"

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
export type MatrixNodeData =
  & EntityOf<EntityKind.matrixNode>
  & TypedAs<"nodeType", NodeType>
  & EntityWithText
  & EntityWithSource
  & EntityWithEffects
  & Partial<EntityWithRating>
  & EntityWithAttrs
  & EntityWithWireless

/**
 * The parts of a {@link MatrixNodeData} an Entity sets on its own `matrix` field. When the node is
 * resolved, a missing name, source or Rating comes from the Entity; effects and description never
 * do, and Node Type defaults to general.
 */
export type EntityMatrixData = Partial<Omit<MatrixNodeData, "kind" | "id">>

/**
 * An Entity's `matrix` field. Unset means its type's default — see `getDefaultMatrixPresence`, which
 * also covers attached Items.
 * - `false`: the Entity has no Matrix node.
 * - `true`: the Entity has a node of its own: the parts its type presets, the rest from the Entity; the same as `{}`.
 * - `"inherit"`: the Entity uses the node of its nearest ancestor that has one.
 * - an object: the Entity has a node, and the object sets the parts that differ from the Entity.
 */
export type EntityMatrixPresence = boolean | "inherit" | EntityMatrixData

export const MatrixNodeDataSchema = z.object({
  ...entityOfSchema(EntityKind.matrixNode).shape,
  ...typedAsSchema("nodeType", z.enum(NodeType)).shape,
  ...EntityWithTextSchema.shape,
  ...EntityWithSourceSchema.shape,
  ...EntityWithEffectsSchema.shape,
  ...EntityWithRatingSchema.partial().shape,
  ...EntityWithAttrsSchema.shape,
  ...EntityWithWirelessSchema.shape,
  // A Known Node being added is parsed before `addKnownNode` gives it its UUID.
  id: z.string(),
  name: z.string().min(1, "Name is required"),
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
