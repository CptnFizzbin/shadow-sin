import { z } from "zod"

/** An Entity that acts in combat: which Initiative Passes it has completed, and its rolled initiative. */
export type EntityWithInitiative = {
  initiative: {
    passesCompleted: number[]
    rolledResults?: number[]
    goingFirst?: boolean
    extraPasses?: number
  }
}

export const EntityWithInitiativeSchema = z.object({
  initiative: z.object({
    passesCompleted: z.number().array(),
    rolledResults: z.number().array().optional(),
    goingFirst: z.boolean().optional(),
    extraPasses: z.number().optional(),
  }),
}) satisfies z.ZodType<EntityWithInitiative>

export const isEntityWithInitiative = (obj: object): obj is EntityWithInitiative => {
  return EntityWithInitiativeSchema.safeParse(obj).success
}
