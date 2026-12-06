import { z } from "zod"

import type { UsageTrack } from "#data/entities/usageTrack.ts"
import { UsageTrackSchema } from "#data/entities/usageTrack.ts"

/** A Spirit or Sprite that owes services to the Runner who called it. */
export type EntityWithServices = {
  /** The services owed, and how many have been used. */
  services: UsageTrack
  /** Whether the Spirit or Sprite is bound (registered, for a Sprite) to that Runner. */
  bound?: boolean
}

export const EntityWithServicesSchema = z.object({
  services: UsageTrackSchema,
  bound: z.boolean().optional(),
}) satisfies z.ZodType<EntityWithServices>
