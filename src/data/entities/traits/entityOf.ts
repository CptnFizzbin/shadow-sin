import { z } from "zod"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { EntityKind } from "#data/entities/entityKind.ts"

/**
 * The identity every Entity has: its kind, id and name. See GLOSSARY.md's **Entity** entry.
 *
 * @example
 * type RatedComplexForm = EntityOf<EntityKind.complexForm> & EntityWithRating
 */
export type EntityOf<K extends EntityKind> = {
  kind: K
  id: UUID
  name: string
}

/**
 * Builds the schema for {@link EntityOf}.
 *
 * @param kind - the Entity kind the schema accepts
 * @returns a schema for an Entity of `kind`
 */
export const entityOfSchema = <K extends EntityKind>(kind: K) => z.object({
  kind: z.literal(kind),
  id: z.uuid(),
  name: z.string(),
}) satisfies z.ZodType<EntityOf<K>>
