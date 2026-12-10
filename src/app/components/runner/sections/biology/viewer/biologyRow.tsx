import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

interface BiologyRowProps {
  label: string
  value: string | number
}

export const BiologyRow: FC<BiologyRowProps> = ({ label, value }) => (
  <Stack direction="row" sx={{ alignItems: "baseline" }}>
    <Typography color="text.secondary" sx={{ minWidth: 100 }}>
      {label}
    </Typography>
    <Typography>
      {value}
    </Typography>
  </Stack>
)
