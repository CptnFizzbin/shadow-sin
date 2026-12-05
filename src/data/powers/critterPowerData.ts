import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import type { SourceData } from "#data/source/sourceData.ts"

/**
 * Represents an innate critter power.
 */
export interface CritterPowerData {
  id: string
  name: string
  description?: string
  source?: SourceData
  effects?: GameEffectData[]
}
