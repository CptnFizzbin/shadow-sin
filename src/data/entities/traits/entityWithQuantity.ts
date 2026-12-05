import { z } from "zod"

/** An Entity held in a countable amount, such as rounds of ammunition or doses of a drug. */
export type EntityWithQuantity = {
  quantity?: number
}

export const EntityWithQuantitySchema = z.object({
  quantity: z.number().optional(),
}) satisfies z.ZodType<EntityWithQuantity>
