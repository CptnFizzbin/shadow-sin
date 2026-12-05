import { z } from "zod"

/**
 * A list field `F` of `T` that an Entity owns, such as a Contact's `favours` or a Spirit's `critterPowers`.
 *
 * @example
 * type PoweredSpirit = EntityOf<EntityKind.spirit> & CollectionOf<"critterPowers", CritterPowerData>
 */
export type CollectionOf<F extends string, T> = { [key in F]: T[] }

/**
 * Builds the schema for {@link CollectionOf}.
 *
 * @param field - the list's field name
 * @param itemSchema - the schema each entry of the list must match
 * @returns a schema for an object whose `field` is a list of `itemSchema`
 * @example
 * const FavoursSchema = collectionOfSchema("favours", FavourDataSchema)
 */
export const collectionOfSchema = <F extends string, T extends z.ZodType>(
  field: F,
  itemSchema: T,
): z.ZodObject<{ [key in F]: z.ZodArray<T> }> => {
  // A computed key widens to `string`; `field` is exactly `F`, so the shape is exactly `{ [F]: T[] }`.
  return z.object({ [field]: itemSchema.array() } as { [key in F]: z.ZodArray<T> })
}
