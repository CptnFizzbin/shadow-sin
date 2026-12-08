import Button from "@mui/material/Button"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { formatNuyen } from "#forms/nuyen/nuyen.tsx"

interface FinancesSummaryTileProps {
  label: string
  amount: number
  color: string
  onClick: () => void
}

/** A balance on the Finances summary row; opens that balance's ledger. */
export const FinancesSummaryTile: FC<FinancesSummaryTileProps> = ({ label, amount, color, onClick }) => (
  <Button
    variant="outlined"
    onClick={onClick}
    aria-haspopup="dialog"
    sx={{
      flexGrow: 1,
      flexDirection: "column",
      gap: 0.5,
      padding: 1,
    }}
  >
    <Typography variant="overline" sx={{ color: "text.secondary", lineHeight: 1 }}>{`${label} ›`}</Typography>
    <Typography
      variant="h2"
      component="span"
      sx={{ color, lineHeight: 1, flexGrow: 1 }}
    >{formatNuyen(amount)}
    </Typography>
  </Button>
)
