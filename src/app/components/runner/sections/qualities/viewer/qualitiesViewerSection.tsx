import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { QualitiesSelectors } from "#state/runner/qualities/qualities.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { Label } from "#ui/text/label.tsx"

import { useQualityInfoDialog } from "./dialogs/qualityInfoDialog.tsx"
import { QualityViewerRow } from "./qualityViewerRow.tsx"

export const QualitiesViewerSection: FC = () => {
  const qualities = useRunnerSelector(QualitiesSelectors.selectAll)
  const qualityInfoDialog = useQualityInfoDialog()

  const positiveQualities = qualities.filter((q) => q.polarity === "positive")
  const negativeQualities = qualities.filter((q) => q.polarity === "negative")

  if (qualities.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ pl: 1 }}>
        No qualities added
      </Typography>
    )
  }

  return (
    <Stack>
      {positiveQualities.length > 0 && (
        <Stack sx={{ gap: 0.5 }}>
          <Label label="Positive Qualities" variant="outlined" />
          {positiveQualities.map((quality) => (
            <QualityViewerRow
              key={quality.id}
              quality={quality}
              onClick={() => qualityInfoDialog.open({ quality })}
            />
          ))}
        </Stack>
      )}

      {negativeQualities.length > 0 && (
        <Stack sx={{ gap: 0.5 }}>
          <Label label="Negative Qualities" variant="outlined" />
          {negativeQualities.map((quality) => (
            <QualityViewerRow
              key={quality.id}
              quality={quality}
              onClick={() => qualityInfoDialog.open({ quality })}
            />
          ))}
        </Stack>
      )}

      {qualityInfoDialog.outlet}
    </Stack>
  )
}
