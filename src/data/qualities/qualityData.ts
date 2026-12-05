import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { EntityKind } from "#data/entities/entityKind.ts"
import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import type { SourceData } from "#data/source/sourceData.ts"

/** Whether a Quality is a positive (costs BP) or a negative (grants BP) one. */
export type QualityPolarity = "positive" | "negative"

/**
 * Represents a quality (positive or negative) that a runner can possess.
 */
export interface QualityData {
  kind: EntityKind.quality
  id: UUID
  name: string
  polarity: QualityPolarity
  bpValue?: number
  rating?: number
  description?: string
  source?: SourceData
  effects?: GameEffectData[]
  incompatibleWith?: string[]
}
