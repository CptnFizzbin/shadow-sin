import type { FocusData } from "#data/items/magicalData.ts"
import { getFocusBondingBp } from "#rules/buildPoints/fociUtils.ts"
import { getFocusBondingCost } from "#rules/magic/focusRules.ts"
import { useEditorMode } from "#state/editor/editorMode.tsx"

/**
 * Formats what Bonding a Focus costs in the current editor mode: BP in the Builder, Karma
 * otherwise.
 *
 * @returns a function that takes a Focus and returns its bonding cost with its currency, e.g. "3 BP"
 */
export function useFocusBondingCostLabel(): (focus: Pick<FocusData, "focusType" | "rating">) => string {
  const { isBuilder } = useEditorMode()
  return (focus) => isBuilder ? `${getFocusBondingBp(focus)} BP` : `${getFocusBondingCost(focus)} Karma`
}
