import { z } from "zod"

import type { ItemState } from "#data/items/itemState.ts"

/**
 * An Item with an Item State, limited to the states `S` its type allows. Absent means Available. See
 * GLOSSARY.md's **Item State** entry.
 */
export type EntityWithState<S extends ItemState> = {
  state?: S
}

/**
 * Builds the schema for {@link EntityWithState}.
 *
 * @param stateSchema - the schema for the Item States the type allows
 * @returns a schema for an Item whose optional `state` matches `stateSchema`
 * @example
 * const SinStateSchema = entityWithStateSchema(CarryOnlyStateSchema)
 */
export const entityWithStateSchema = <S extends ItemState>(stateSchema: z.ZodType<S>) => z.object({
  state: stateSchema.optional(),
}) satisfies z.ZodType<EntityWithState<S>>
