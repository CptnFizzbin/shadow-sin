import Alert from "@mui/material/Alert"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { useQualityFormDialog } from "#app/components/runner/sections/qualities/viewer/dialogs/qualityFormDialog.tsx"
import type { QualityPolarity } from "#data/qualities/qualityData.ts"
import { BuilderConfig } from "#rules/buildPoints/builderConfig.ts"
import { useQualitiesBuildPoints } from "#state/builder/buildPoints/useQualitiesBuildPoints.ts"
import { EditorMode } from "#state/editor/editorMode.tsx"
import { QualitiesSelectors } from "#state/runner/qualities/qualities.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { Label } from "#ui/text/label.tsx"

import { QualitiesListItem } from "./qualitiesListItem.tsx"

interface QualitiesListProps {
  polarity?: QualityPolarity | "all"
}

export const QualitiesList: FC<QualitiesListProps> = ({ polarity = "all" }) => {
  const dispatch = useRunnerStoreDispatch()
  const qualities = useRunnerSelector(QualitiesSelectors.selectAll)
  const qualitiesBuildPoints = useQualitiesBuildPoints()
  const qualityFormDialog = useQualityFormDialog()

  let label: string
  let bpLabel: string
  let bpValue: number
  switch (polarity) {
    case "positive":
      label = "Positive Qualities"
      bpLabel = "Cost"
      bpValue = qualitiesBuildPoints.positive
      break
    case "negative":
      label = "Negative Qualities"
      bpLabel = "Bonus"
      bpValue = qualitiesBuildPoints.negative
      break
    case "all":
    default:
      label = "Qualities"
      bpLabel = "Net"
      bpValue = qualitiesBuildPoints.spent
      break
  }

  const filteredQualities = qualities.filter(
    (q) => polarity === "all" || q.polarity === polarity,
  )

  return (
    <>
      <Label label={label} variant="outlined" />

      <EditorMode.IsBuilder>
        <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
          <Typography color="secondary.main">
            {bpLabel}: {bpValue} BP
          </Typography>
        </Stack>
      </EditorMode.IsBuilder>

      {polarity === "negative" && qualitiesBuildPoints.negative > BuilderConfig.qualities.maxNegativeBpBonus && (
        <EditorMode.IsBuilder>
          <Alert severity="warning" sx={{ py: 0 }}>
            Negative qualities exceed the {BuilderConfig.qualities.maxNegativeBpBonus} BP bonus limit.
          </Alert>
        </EditorMode.IsBuilder>
      )}

      {filteredQualities.length === 0
        ? (
            <Typography color="text.secondary" sx={{ pl: 1 }}>
              No {label} qualities added
            </Typography>
          )
        : (
            <Stack sx={{ gap: 0.5 }}>
              {filteredQualities.map((quality) => (
                <QualitiesListItem
                  key={quality.name}
                  quality={quality}
                  onClick={async () => {
                    const updated = await qualityFormDialog.open({ quality })
                    if (updated) dispatch(Actions.qualities.updateQuality(updated))
                  }}
                  onRemove={() => dispatch(Actions.qualities.removeQuality(quality.name))}
                />
              ))}
            </Stack>
          )}

      {qualityFormDialog.outlet}
    </>
  )
}
