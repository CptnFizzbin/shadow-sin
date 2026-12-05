import { z } from "zod"

/** An Entity that can spend Edge: `edge.current` is its Edge Pool, the points it can still spend right now. */
export type EntityWithEdge = {
  edge: {
    current: number
  }
}

export const EntityWithEdgeSchema = z.object({
  edge: z.object({
    current: z.number(),
  }),
}) satisfies z.ZodType<EntityWithEdge>

export const isEntityWithEdge = (obj: object): obj is EntityWithEdge => {
  return EntityWithEdgeSchema.safeParse(obj).success
}
