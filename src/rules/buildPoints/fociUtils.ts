import type { FocusData } from "#data/items/magicalData.ts"

import { BuilderConfig } from "./builderConfig.ts"

/**
 * The BP it costs to Bond a Focus during creation: its Force (SR4A p.87).
 *
 * @param focus - the Focus to Bond
 * @returns the BP cost
 */
export const getFocusBondingBp = (focus: Pick<FocusData, "rating">): number => {
  return Math.max(0, focus.rating) * BuilderConfig.magic.foci.bpCost.bondingPerForce
}

/**
 * The BP that Bonding foci costs during creation.
 *
 * @param foci - the Runner's foci; unbonded ones cost nothing
 * @returns the total BP for every Bonded Focus among `foci`
 */
export const calculateBondedFociBp = (foci: Pick<FocusData, "bonded" | "rating">[]): number => {
  return foci
    .filter((focus) => focus.bonded)
    .reduce((sum, focus) => sum + getFocusBondingBp(focus), 0)
}
