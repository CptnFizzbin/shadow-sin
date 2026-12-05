import type { ItemState } from "#data/items/itemState.ts"

/**
 * An Item with an Item State, limited to the states `S` its type allows. Absent means Available. See
 * GLOSSARY.md's **Item State** entry.
 */
export type EntityWithState<S extends ItemState> = {
  state?: S
}
