import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC, ReactNode } from "react"

import { formatNuyen } from "#forms/nuyen/nuyen.tsx"

interface LedgerBalanceProps {
  label: string
  amount: number
  /** Palette colour for the amount, e.g. `"warning.main"`. */
  color: string
  /** A line under the amount, e.g. a Loan's interest. */
  caption?: ReactNode
}

/** The big balance at the top of a ledger screen. */
export const LedgerBalance: FC<LedgerBalanceProps> = ({ label, amount, color, caption }) => (
  <Stack sx={{ gap: 0, minWidth: 0 }}>
    <Typography variant="overline" sx={{ color: "text.secondary", lineHeight: 1 }}>{label}</Typography>
    <Typography variant="h1" component="p" sx={{ color, lineHeight: 1 }}>{formatNuyen(amount)}</Typography>
    {caption && <Typography variant="body2" sx={{ color: "text.secondary" }}>{caption}</Typography>}
  </Stack>
)
