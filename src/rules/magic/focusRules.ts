import { DicePoolId } from "#data/gameEffects/dicePoolId.ts"
import type { DicePoolModEffect } from "#data/gameEffects/gameEffectData.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import { ItemState } from "#data/items/itemState.ts"
import type { FocusData } from "#data/items/magicalData.ts"
import { focusBondingKarmaMultiplier, focusEffectTag, FocusType } from "#data/magic/focusData.ts"
import type { SpellData } from "#data/magic/spellData.ts"
import { getItemState, isItemOnHand } from "#rules/items/itemStateRules.ts"

/** The Karma it costs to Bond `focus`: its Force times its type's multiplier. */
export function getFocusBondingCost(focus: Pick<FocusData, "focusType" | "rating">): number {
  return Math.max(0, focus.rating) * focusBondingKarmaMultiplier[focus.focusType]
}

/** Whether `focus`'s Game Effects apply: only while it is both Bonded and Equipped. */
export function focusEffectsApply(focus: Pick<FocusData, "bonded" | "state">): boolean {
  return !!focus.bonded && getItemState(focus) === ItemState.equipped
}

const poolMod = (target: DicePoolId, value: number, subTarget?: string): DicePoolModEffect => ({
  type: GameEffectType.dicePoolMod,
  target,
  value,
  tags: [focusEffectTag],
  ...(subTarget === undefined ? {} : { subTarget }),
})

/**
 * The Game Effects `focus` grants while it applies.
 *
 * @param focus - the Focus whose bonus to turn into Game Effects
 * @returns +Force dice to the tests its type covers, narrowed to its linked spell category, spirit
 *   type, or (for a Weapon Focus) the weapon it is attached to, tagged so that only the highest
 *   focus bonus on a test applies. Empty when the Focus has no Force, lacks the link its type
 *   needs, or its type's bonus has no dice pool on the sheet.
 */
export function getFocusGameEffects(focus: FocusData): DicePoolModEffect[] {
  const { rating: force, spellCategory, spiritType } = focus
  if (force <= 0) return []

  switch (focus.focusType) {
    case FocusType.Spellcasting:
      return spellCategory ? [poolMod(DicePoolId.spellcasting, force, spellCategory)] : []
    case FocusType.Counterspelling:
      return spellCategory ? [poolMod(DicePoolId.counterspelling, force, spellCategory)] : []
    case FocusType.Sustaining:
    case FocusType.Anchoring:
    case FocusType.Centering:
    case FocusType.Masking:
    case FocusType.Shielding:
    case FocusType.SymbolicLink:
      return []
    case FocusType.Summoning:
      return spiritType ? [poolMod(DicePoolId.summoning, force, spiritType)] : []
    case FocusType.Banishing:
      return spiritType ? [poolMod(DicePoolId.banishing, force, spiritType)] : []
    case FocusType.Binding:
      return spiritType ? [poolMod(DicePoolId.binding, force, spiritType)] : []
    case FocusType.Weapon: {
      const weaponId = focus.items.parentId
      return weaponId ? [poolMod(DicePoolId.attack, force, weaponId)] : []
    }
    case FocusType.Power:
      return [poolMod(DicePoolId.magicTests, force)]
  }
}

/**
 * Whether `focus` can hold `spell` in place of its caster: a Bonded, On Hand Sustaining Focus with
 * some Force, tied to the Spell's category.
 */
export function canFocusSustainSpell(
  focus: Pick<FocusData, "focusType" | "rating" | "spellCategory" | "bonded" | "state">,
  spell: Pick<SpellData, "category">,
): boolean {
  return focus.focusType === FocusType.Sustaining
    && focus.rating > 0
    && focus.spellCategory === spell.category
    && !!focus.bonded
    && isItemOnHand(focus)
}

/**
 * The foci among `foci` free to hold `spell`: those that {@link canFocusSustainSpell can sustain it}
 * and aren't already holding another sustained Spell among `spells`.
 */
export function getAvailableSustainingFoci(
  foci: FocusData[],
  spells: Pick<SpellData, "id" | "sustained" | "sustainedBy">[],
  spell: Pick<SpellData, "id" | "category">,
): FocusData[] {
  const heldFocusIds = new Set(
    spells
      .filter((other) => other.id !== spell.id && other.sustained === true && other.sustainedBy)
      .map((other) => other.sustainedBy),
  )
  return foci.filter((focus) => !heldFocusIds.has(focus.id) && canFocusSustainSpell(focus, spell))
}

/** How a Runner's Bonded foci measure up against the Bonded Foci Limit and the Foci Force Limit. */
export interface BondedFociLimits {
  bondedCount: number
  /** The Bonded Foci Limit: the Runner's Magic. */
  maxBondedCount: number
  totalForce: number
  /** The Foci Force Limit: the Runner's Magic × 5. */
  maxTotalForce: number
  isOverCountLimit: boolean
  isOverForceLimit: boolean
}

/** Checks the Bonded foci among `foci` against the limits a Runner with `magic` can sustain. */
export function getBondedFociLimits(foci: Pick<FocusData, "bonded" | "rating">[], magic: number): BondedFociLimits {
  const bonded = foci.filter((focus) => focus.bonded)
  const bondedCount = bonded.length
  const totalForce = bonded.reduce((sum, focus) => sum + Math.max(0, focus.rating), 0)
  const maxBondedCount = Math.max(0, magic)
  const maxTotalForce = maxBondedCount * 5

  return {
    bondedCount,
    maxBondedCount,
    totalForce,
    maxTotalForce,
    isOverCountLimit: bondedCount > maxBondedCount,
    isOverForceLimit: totalForce > maxTotalForce,
  }
}
