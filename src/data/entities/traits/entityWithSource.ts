import { z } from "zod"

import type { SourceData } from "#data/source/sourceData.ts"
import { SourceDataSchema } from "#data/source/sourceData.ts"

/** An Entity that cites the rulebook it comes from. */
export type EntityWithSource = {
  source?: SourceData
}

export const EntityWithSourceSchema = z.object({
  source: SourceDataSchema.optional(),
}) satisfies z.ZodType<EntityWithSource>
