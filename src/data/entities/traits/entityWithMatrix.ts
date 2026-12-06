import { z } from "zod"

import type { EntityMatrixPresence } from "#data/matrix/matrixNodeData.ts"
import { EntityMatrixPresenceSchema } from "#data/matrix/matrixNodeData.ts"

/** An Entity that can have a Matrix presence. See GLOSSARY.md's **Node** entry. */
export type EntityWithMatrix = {
  /**
   * The Entity's Matrix presence (see {@link EntityMatrixPresence}). Absent means its type's default —
   * see `getDefaultMatrixPresence`.
   */
  matrix?: EntityMatrixPresence
}

export const EntityWithMatrixSchema = z.object({
  matrix: EntityMatrixPresenceSchema.optional(),
}) satisfies z.ZodType<EntityWithMatrix>
