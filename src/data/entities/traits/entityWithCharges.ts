import { z } from "zod"

import type { UsageTrack } from "#data/entities/usageTrack.ts"
import { UsageTrackSchema } from "#data/entities/usageTrack.ts"

/** An Entity with limited uses that are spent during play and refilled later. */
export type EntityWithCharges = {
  charges?: UsageTrack
}

export const EntityWithChargesSchema = z.object({
  charges: UsageTrackSchema.optional(),
}) satisfies z.ZodType<EntityWithCharges>
