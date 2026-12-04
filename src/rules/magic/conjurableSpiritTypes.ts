import { SpiritType } from "#data/magic/spiritData.ts"
import { isTraditionSpirit } from "#data/magic/spiritRegistry.ts"
import type { TraditionData } from "#data/magic/traditionData.ts"

/**
 * Lists the spirit types a magician can conjure.
 *
 * @param tradition - the magician's tradition, or `null`/`undefined` when none is set
 * @returns every spirit type when there's no tradition; otherwise the tradition's spirit types plus every
 *   non-tradition type (such as Watchers), without duplicates
 */
export const conjurableSpiritTypes = (tradition: TraditionData | null | undefined): SpiritType[] => {
  if (!tradition) return Object.values(SpiritType)

  return [...new Set([
    ...Object.values(tradition.spiritTypes),
    ...Object.values(SpiritType).filter((spiritType) => !isTraditionSpirit(spiritType)),
  ])]
}
