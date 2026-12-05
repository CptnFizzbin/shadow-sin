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

// Checks only the fields selectors branch on; the free-text details can be anything a Player typed.
const EntityWithBiologySchema = z.object({
  biology: z.object({
    metatype: z.enum(MetatypeType),
    awakening: z.enum(AwakeningType),
  }),
})

export const isEntityWithBiology = (obj: object): obj is EntityWithBiology => {
  return EntityWithBiologySchema.safeParse(obj).success
}
