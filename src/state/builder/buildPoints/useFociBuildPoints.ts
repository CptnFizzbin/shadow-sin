import { ItemType } from "#data/items/itemType.ts"
import { isFocusData } from "#data/items/magicalData.ts"
import { calculateBondedFociBp } from "#rules/buildPoints/fociUtils.ts"
import { BuilderSectionId } from "#state/builder/builderSectionId.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

import type { BpLineItem } from "./bpLineItem.ts"

/** The BP spent Bonding foci during creation. Shown only once the Runner owns a Focus. */
export const useFociBuildPoints = (): BpLineItem => {
  const magicalItems = useRunnerSelector(ItemSelectors.selectByType, { itemType: ItemType.magical })
  const foci = Object.values(magicalItems).filter(isFocusData)

  return {
    // Foci are bought in the Gear section, so the line links there.
    sectionId: BuilderSectionId.gear,
    label: "Foci",
    spent: calculateBondedFociBp(foci),
    enabled: foci.length > 0,
  }
}
