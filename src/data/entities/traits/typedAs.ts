/**
 * A discriminant field `F` holding `V` — an Entity's second-level discriminant under its `kind`, such
 * as an Item's `itemType` or a Weapon's `weaponType`. Wrap it in `Partial<>` for an optional one.
 *
 * @example
 * type SimpleCredstick = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.credstick>
 */
export type TypedAs<F extends string, V> = { [key in F]: V }
