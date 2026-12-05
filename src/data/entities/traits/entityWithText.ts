import { z } from "zod"

/** An Entity with free-text prose: a `description` of what it is, and the Player's own `notes`. */
export type EntityWithText = {
  description?: string
  notes?: string
}

export const EntityWithTextSchema = z.object({
  description: z.string().optional(),
  notes: z.string().optional(),
}) satisfies z.ZodType<EntityWithText>
