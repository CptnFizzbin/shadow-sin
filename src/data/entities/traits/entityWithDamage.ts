import { z } from "zod"

import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { EntityDamage } from "#data/entities/entityData.ts"

/**
 * An Entity with damage tracks — `T` narrows them to the tracks its type has, e.g.
 * `EntityWithDamage<DamageTrackKey.matrix>` for an Agent. A Runner has every track.
 */
export type EntityWithDamage<T extends DamageTrackKey = DamageTrackKey> = {
  damage: EntityDamage<T>
}

// Checks only that `damage` is a record of numbers: each type has its own set of tracks, and the guard
// accepts every one of them.
export const EntityWithDamageSchema = z.object({
  damage: z.record(z.string(), z.number()),
}) satisfies z.ZodType<{ damage: Partial<EntityDamage> }>

export const isEntityWithDamage = (obj: object): obj is EntityWithDamage => {
  return EntityWithDamageSchema.safeParse(obj).success
}
