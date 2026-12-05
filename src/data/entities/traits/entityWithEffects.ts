import { z } from "zod"

import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { GameEffectDataSchema } from "#data/gameEffects/gameEffectData.ts"

/** An Entity that can contribute Game Effects. See GLOSSARY.md's **GameEffect** entry. */
export type EntityWithEffects = {
  effects?: GameEffectData[]
}

export const EntityWithEffectsSchema = z.object({
  effects: GameEffectDataSchema.array().optional(),
}) satisfies z.ZodType<EntityWithEffects>
