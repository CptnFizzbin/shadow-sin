import { z } from "zod"

import { MetatypeType } from "#data/biology/metatypeData.ts"
import { AwakeningType } from "#data/magic/awakeningType.ts"

/** An Entity with a body: its Metatype, its Awakening, and the physical details a Player describes it by. */
export type EntityWithBiology = {
  biology: {
    metatype: MetatypeType
    awakening: AwakeningType
    gender: null | string
    age: null | number
    weight: null | string
    height: null | string
  }
}

export const EntityWithBiologySchema = z.object({
  biology: z.object({
    metatype: z.enum(MetatypeType),
    awakening: z.enum(AwakeningType),
    gender: z.string().nullable(),
    age: z.number().nullable(),
    weight: z.string().nullable(),
    height: z.string().nullable(),
  }),
}) satisfies z.ZodType<EntityWithBiology>

// Checks only the fields selectors branch on; the free-text details can be anything a Player typed.
const BiologyBranchFieldsSchema = z.object({
  biology: EntityWithBiologySchema.shape.biology.pick({ metatype: true, awakening: true }),
})

export const isEntityWithBiology = (obj: object): obj is EntityWithBiology => {
  return BiologyBranchFieldsSchema.safeParse(obj).success
}
