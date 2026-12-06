import type { AlertInfo } from "#common/alerts/alertInfo.ts"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { isAdept } from "#rules/buildPoints/adeptPowersUtils.ts"
import { useEntitySelector } from "#state/entity/useEntitySelector.ts"
import { AdeptPowersSelectors } from "#state/runner/adeptPowers/adeptPowers.selector.ts"
import { AttrSelectors } from "#state/runner/attributes/attributes.selector.ts"
import { BiologySelectors } from "#state/runner/biology/biology.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

export const useAdeptPowersAlerts = (): AlertInfo[] => {
  const awakeningType = useRunnerSelector(BiologySelectors.selectAwakening)
  const magicAttr = useEntitySelector(AttrSelectors.selectValue, { key: AttributeKey.magic })
  const powerPointsUsed = useRunnerSelector(AdeptPowersSelectors.selectUsed)

  const statuses: AlertInfo[] = []

  if (!isAdept(awakeningType)) return statuses

  const powerPointsMax = magicAttr

  if (powerPointsUsed > powerPointsMax) {
    statuses.push({
      section: "Adept Powers",
      severity: "error",
      title: "Power Points Exceeded",
      message: `Power points used (${powerPointsUsed}) exceeds maximum (${powerPointsMax}).`,
    })
  }

  return statuses
}
