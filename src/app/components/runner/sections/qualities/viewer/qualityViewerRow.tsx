import ButtonBase from "@mui/material/ButtonBase"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import type { QualityData } from "#data/qualities/qualityData.ts"

interface QualityViewerRowProps {
  quality: QualityData
  onClick: () => void
}

export const QualityViewerRow: FC<QualityViewerRowProps> = ({ quality, onClick }) => {
  const { rating } = quality
  return (
    <ButtonBase
      component={Paper}
      onClick={onClick}
      aria-label={`View ${quality.name}`}
      sx={{
        "paddingX": 1,
        "paddingY": 0.5,
        "width": "100%",
        "textAlign": "left",
        "&:hover": { bgcolor: "action.hover" },
      }}
    >
      <Typography>
        {quality.name}
        {rating !== undefined && ` (Rating ${rating})`}
      </Typography>
    </ButtonBase>
  )
}
