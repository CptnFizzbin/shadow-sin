import type { ItemCharges } from "#data/items/itemCharges.ts"

/** An Entity with limited uses that are spent during play and refilled later. */
export type EntityWithCharges = {
  charges?: ItemCharges
}
