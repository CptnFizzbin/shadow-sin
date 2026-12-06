import Chip from "@mui/material/Chip"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { KarmaValue } from "#app/components/runner/karma/viewer/karmaValue.tsx"
import { AttributeLabels, AttributeOrder } from "#data/attributes/attributeKey.ts"
import { AttrSelectors } from "#state/runner/attributes/attributes.selector.ts"
import { DamageSelectors } from "#state/runner/damage/damage.selector.ts"
import { KarmaSelectors } from "#state/runner/karma/karma.selector.ts"
import { ProfileSelectors } from "#state/runner/profile/profile.selector.ts"
import { ReputationSelectors } from "#state/runner/reputation/reputation.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

/**
 * Compact, always-visible summary of the Runner currently being viewed, rendered as a second
 * row in the app header: name, core attributes, damage track values, reputation, and karma.
 * Matrix Attributes are left out; the quick access panel shows them.
 */
export const RunnerHeaderSummary: FC = () => {
  const displayName = useRunnerSelector(ProfileSelectors.selectDisplayName)
  const attributes = useRunnerSelector(AttrSelectors.selectAllRatings)
  const physicalTrack = useRunnerSelector(DamageSelectors.track.physical)
  const stunTrack = useRunnerSelector(DamageSelectors.track.stun)
  const reputation = useRunnerSelector(ReputationSelectors.selectAll)
  const currentKarma = useRunnerSelector(KarmaSelectors.selectCurrent)

  const visibleAttributeKeys = AttributeOrder
    .filter((key) => attributes[key] && attributes[key] >= 1)

  return (
    <Paper
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider",
        position: "sticky",
        top: 0,
        zIndex: "appBar",
      }}
    >
      <Stack sx={{ padding: 1 }}>
        <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between" }}>
          <Typography sx={{ fontSize: "large", fontWeight: "bold", whiteSpace: "nowrap" }}>
            {displayName}
          </Typography>

          <Stack direction="row" sx={{ alignItems: "baseline" }}>
            <Chip
              size="small"
              variant="outlined"
              label={`Rep | ${reputation.streetCred} - ${reputation.notoriety} - ${reputation.awareness}`}
              sx={{ flexShrink: 0 }}
            />
            <KarmaValue amount={currentKarma} sx={{ flexShrink: 0 }} />
          </Stack>
        </Stack>

        <Stack direction="row" sx={{ justifyContent: "space-around" }}>
          {visibleAttributeKeys.map((key) => (
            <Stack key={key} sx={{ alignItems: "center", gap: 0 }}>
              <Typography variant="body2" sx={{ whiteSpace: "nowrap" }}>
                {AttributeLabels[key]}
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: "nowrap" }}>
                {attributes[key]}
              </Typography>
            </Stack>
          ))}
        </Stack>

        <Stack direction="row">
          <Chip sx={{ flex: 1 }} size="small" label={`Physical ${physicalTrack.current}/${physicalTrack.max}`} />
          <Chip sx={{ flex: 1 }} size="small" label={`Stun ${stunTrack.current}/${stunTrack.max}`} />
        </Stack>
      </Stack>
    </Paper>
  )
}
