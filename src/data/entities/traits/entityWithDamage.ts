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

/**
 * Builds the schema for {@link EntityWithDamage}: each of `tracks` holds a count of damage boxes, 0 or more.
 *
 * @param tracks - the damage tracks the Entity's type has
 * @returns a schema for an Entity whose `damage` has exactly `tracks`
 * @example
 * const SpiritDamageSchema = entityWithDamageSchema([DamageTrackKey.physical, DamageTrackKey.stun])
 */
export const entityWithDamageSchema = <T extends DamageTrackKey>(
  tracks: readonly T[],
): z.ZodObject<{ damage: z.ZodObject<{ [track in T]: z.ZodNumber }> }> => {
  const trackSchemas = Object.fromEntries(tracks.map((track) => [track, z.number().int().min(0)]))
  // `Object.fromEntries` widens its keys to `string`; they are exactly `tracks`.
  return z.object({
    damage: z.object(trackSchemas as { [track in T]: z.ZodNumber }),
  })
}

// Checks only that `damage` is a record of numbers: each type has its own set of tracks, and the guard
// accepts every one of them.
const AnyEntityDamageSchema = z.object({
  damage: z.record(z.string(), z.number()),
}) satisfies z.ZodType<{ damage: Partial<EntityDamage> }>

export const isEntityWithDamage = (obj: object): obj is EntityWithDamage => {
  return AnyEntityDamageSchema.safeParse(obj).success
}
