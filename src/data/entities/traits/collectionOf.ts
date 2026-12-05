/**
 * A list field `F` of `T` that an Entity owns, such as a Contact's `favours` or a Spirit's `critterPowers`.
 *
 * @example
 * type PoweredSpirit = EntityOf<EntityKind.spirit> & CollectionOf<"critterPowers", CritterPowerData>
 */
export type CollectionOf<F extends string, T> = { [key in F]: T[] }
