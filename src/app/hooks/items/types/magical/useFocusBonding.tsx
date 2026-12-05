import type { FocusData } from "#data/items/magicalData.ts"
import { getFocusBondingBp } from "#rules/buildPoints/fociUtils.ts"
import { getFocusBondingCost } from "#rules/magic/focusRules.ts"
import { useEditorMode } from "#state/editor/editorMode.tsx"
import { KarmaSelectors } from "#state/runner/karma/karma.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { useAlertDialog } from "#ui/dialog/alertDialog.tsx"
import { useConfirmDialog } from "#ui/dialog/confirmDialog.tsx"

/**
 * Bonding and unbonding a Focus, each behind a confirmation. In the Builder, a bond is a creation
 * choice paid in BP, and unbonding refunds it. Otherwise `bond` spends the Karma the Focus costs,
 * or explains why it can't when the Runner hasn't enough, and `unbond` warns that the Karma is
 * lost. Render `outlet` once next to whatever calls them.
 */
export function useFocusBonding() {
  const dispatch = useRunnerStoreDispatch()
  const currentKarma = useRunnerSelector(KarmaSelectors.selectCurrent)
  const confirmDialog = useConfirmDialog()
  const alertDialog = useAlertDialog()
  const { isBuilder } = useEditorMode()

  const bondWithBuildPoints = async (focus: FocusData) => {
    const bpCost = getFocusBondingBp(focus)
    const confirmed = await confirmDialog.confirm({
      title: `Bond ${focus.name}?`,
      body: `Bonding this Force ${focus.rating} ${focus.focusType} Focus during creation costs ${bpCost} BP. Once Bonded, it can be equipped and stashed freely.`,
      confirmLabel: `Bond for ${bpCost} BP`,
      slotProps: { confirmButton: { color: "primary" } },
    })
    if (confirmed) dispatch(Actions.item.bondFocusWithBuildPoints({ id: focus.id }))
  }

  const bondWithKarma = async (focus: FocusData) => {
    const karmaCost = getFocusBondingCost(focus)

    if (karmaCost > currentKarma) {
      await alertDialog.open({
        title: "Not enough Karma",
        body: `Bonding ${focus.name} costs ${karmaCost} Karma, but you only have ${currentKarma}.`,
        slotProps: { confirmButton: { color: "primary" } },
      })
      return
    }

    const confirmed = await confirmDialog.confirm({
      title: `Bond ${focus.name}?`,
      body: `Bonding this Force ${focus.rating} ${focus.focusType} Focus costs ${karmaCost} Karma (you have ${currentKarma}). Once Bonded, it can be equipped and stashed freely.`,
      confirmLabel: `Bond for ${karmaCost} Karma`,
      slotProps: { confirmButton: { color: "primary" } },
    })
    if (confirmed) dispatch(Actions.item.bondFocus(focus))
  }

  const unbond = async (focus: FocusData) => {
    const confirmed = await confirmDialog.confirm({
      title: `Unbond ${focus.name}?`,
      body: isBuilder
        ? `The ${getFocusBondingBp(focus)} BP spent bonding it is refunded.`
        : `The ${getFocusBondingCost(focus)} Karma spent bonding it is lost, and bonding it again costs the full price.`,
      confirmLabel: "Unbond",
    })
    if (confirmed) dispatch(Actions.item.unbondFocus({ id: focus.id }))
  }

  return {
    bond: isBuilder ? bondWithBuildPoints : bondWithKarma,
    unbond,
    outlet: (
      <>
        {confirmDialog.outlet}
        {alertDialog.outlet}
      </>
    ),
  }
}
