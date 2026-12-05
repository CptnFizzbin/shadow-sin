import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import type { SourceData } from "#data/source/sourceData.ts"

/**
 * Base interface of a Critter Power.
 */
export interface PowerData {
  type: string
  id: string
  name: string
  description?: string
  source?: SourceData
  effects?: GameEffectData[]
}
