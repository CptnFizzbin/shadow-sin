import ButtonBase from "@mui/material/ButtonBase"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { formatNuyen } from "#forms/nuyen/nuyen.tsx"

interface FinancesSummaryTileProps {
  label: string
  amount: number
  /** Palette colour for the amount, e.g. `"error.main"`. */
  color: string
  caption?: string
  onClick: () => void
}

/** A balance on the Finances summary row; opens that balance's ledger. */
export const FinancesSummaryTile: FC<FinancesSummaryTileProps> = ({ label, amount, color, caption, onClick }) => (
  <Paper sx={{ flex: 1, minWidth: 0 }}>
    <ButtonBase
      onClick={onClick}
      aria-haspopup="dialog"
      sx={{ width: "100%", minHeight: 76, flexDirection: "column", gap: 0.5, padding: 1 }}
    >
      <Typography variant="overline" sx={{ color: "text.secondary", lineHeight: 1 }}>{`${label} ›`}</Typography>
      <Typography variant="h2" component="span" sx={{ color, lineHeight: 1 }}>{formatNuyen(amount)}</Typography>
      {caption && <Typography variant="caption" sx={{ color: "text.secondary" }}>{caption}</Typography>}
    </ButtonBase>
  </Paper>
)
