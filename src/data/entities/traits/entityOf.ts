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
