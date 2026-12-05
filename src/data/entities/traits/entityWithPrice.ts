import type { AvailabilityInfo } from "#data/items/availabilityInfo.ts"

/** An Entity that can be bought: what it costs in nuyen and how hard it is to get. */
export type EntityWithPrice = {
  cost?: number
  availability?: AvailabilityInfo
}
