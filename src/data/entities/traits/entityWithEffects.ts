import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"

/** An Entity that can contribute Game Effects. See GLOSSARY.md's **GameEffect** entry. */
export type EntityWithEffects = {
  effects?: GameEffectData[]
}
