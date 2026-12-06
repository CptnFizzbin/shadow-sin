import { z } from "zod"

/**
 * A discriminant field `F` holding `V` — an Entity's second-level discriminant under its `kind`, such
 * as an Item's `itemType` or a Weapon's `weaponType`. Wrap it in `Partial<>` for an optional one.
 *
 * @example
 * type SimpleCredstick = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.credstick>
 */
export type TypedAs<F extends string, V> = { [key in F]: V }

/**
 * Builds the schema for {@link TypedAs}.
 *
 * @param field - the discriminant's field name
 * @param valueSchema - the schema for the value the field holds
 * @returns a schema for an object whose `field` matches `valueSchema`
 * @example
 * const SpellTypeSchema = typedAsSchema("spellType", z.enum(SpellType))
 */
export const typedAsSchema = <F extends string, V extends z.ZodType>(
  field: F,
  valueSchema: V,
): z.ZodObject<{ [key in F]: V }> => {
  // A computed key widens to `string`; `field` is exactly `F`, so the shape is exactly `{ [F]: V }`.
  return z.object({ [field]: valueSchema } as { [key in F]: V })
}
