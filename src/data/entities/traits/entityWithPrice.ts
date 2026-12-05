import { z } from "zod"

import type { AvailabilityInfo } from "#data/items/availabilityInfo.ts"

/** An Entity that can be bought: what it costs in nuyen and how hard it is to get. */
export type EntityWithPrice = {
  cost?: number
  availability?: AvailabilityInfo
}

export const EntityWithPriceSchema = z.object({
  cost: z.number().optional(),
  availability: z.object({
    rating: z.number(),
    restricted: z.boolean().optional(),
    forbidden: z.boolean().optional(),
  }).optional(),
}) satisfies z.ZodType<EntityWithPrice>
