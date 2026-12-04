import { z } from "zod"

import { AttributeKey } from "#data/attributes/attributeKey.ts"

/** An Entity with attribute ratings, such as `RunnerData` and `VehicleData`. */
export interface EntityWithAttrs {
  attributes: Partial<Record<AttributeKey, number>>
}

export const EntityWithAttrsSchmea = z.object({
  attributes: z.partialRecord(z.enum(AttributeKey), z.number()),
}) satisfies z.ZodType<EntityWithAttrs>

export const isEntityWithAttrs = (obj: object): obj is EntityWithAttrs => {
  return EntityWithAttrsSchmea.safeParse(obj).success
}
