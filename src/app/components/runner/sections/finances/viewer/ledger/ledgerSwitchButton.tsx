import Button from "@mui/material/Button"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { formatNuyen } from "#forms/nuyen/nuyen.tsx"

interface LedgerSwitchButtonProps {
  /** The other ledger's name, e.g. `"Loans"`. */
  label: string
  /** The other ledger's balance. */
  amount: number
  onClick: () => void
}

/** Jumps to the other side of the Finances ledger, showing that side's balance. */
export const LedgerSwitchButton: FC<LedgerSwitchButtonProps> = ({ label, amount, onClick }) => (
  <Button variant="outlined" onClick={onClick} sx={{ flexShrink: 0 }}>
    <Stack sx={{ gap: 0, alignItems: "flex-end" }}>
      <Typography variant="overline" sx={{ color: "text.secondary", lineHeight: 1.4 }}>{`${label} ›`}</Typography>
      <Typography sx={{ color: "text.primary" }}>{formatNuyen(amount)}</Typography>
    </Stack>
  </Button>
)
