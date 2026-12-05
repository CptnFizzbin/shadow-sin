import { z } from "zod"

import type { QualityData } from "#data/qualities/qualityData.ts"
import { QualityDataSchema } from "#data/qualities/qualityData.ts"

/** An Entity with a list of Qualities. Implemented by `RunnerData`; consumed by `DamageSelectors`
 *  for High/Low Pain Tolerance effects. */
export interface EntityWithQualities {
  qualities: QualityData[]
}

export const EntityWithQualitiesSchema = z.object({
  qualities: QualityDataSchema.array(),
}) satisfies z.ZodType<EntityWithQualities>

export const isEntityWithQualities = (obj: object): obj is EntityWithQualities => {
  return EntityWithQualitiesSchema.safeParse(obj).success
}
