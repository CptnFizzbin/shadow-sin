import type { SpiritType } from "#data/magic/spiritData.ts"
import { SpiritRegistry } from "#data/magic/spiritRegistry.ts"

/**
 * Returns the base powers a spirit of `spiritType` has under a tradition. Spirits of a
 * possession-based tradition cannot materialize, so they have Possession in place of
 * Materialization.
 *
 * @param spiritType - the spirit's type
 * @param possessionBased - whether the summoner's tradition is possession-based
 * @returns the spirit's base power names, in the order of its stat block
 */
export function spiritBasePowers(spiritType: SpiritType, possessionBased: boolean): string[] {
  const { basePowers } = SpiritRegistry[spiritType]
  if (!possessionBased) return basePowers
  return basePowers.map((power) => (power === "Materialization" ? "Possession" : power))
}
