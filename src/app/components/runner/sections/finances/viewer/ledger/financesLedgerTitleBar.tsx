import Button from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { RiArrowLeftSLine } from "@remixicon/react"
import type { FC } from "react"

interface FinancesLedgerTitleBarProps {
  title: string
  onBack: () => void
  /** Ledger screens only: the entry form a Save button submits, and whether it can be saved. */
  save?: {
    formId: string
    disabled: boolean
    color: "success" | "error" | "warning" | "primary"
  }
}

/** The Finances ledger dialog's app bar: back, the screen's title, and Save on ledger screens. */
export const FinancesLedgerTitleBar: FC<FinancesLedgerTitleBarProps> = ({ title, onBack, save }) => (
  <Stack direction="row" sx={{ alignItems: "center", textAlign: "left" }}>
    <IconButton onClick={onBack} aria-label="Back" color="primary">
      <RiArrowLeftSLine />
    </IconButton>
    <Typography variant="h2" component="span" noWrap sx={{ color: "primary.main", flex: 1 }}>{title}</Typography>
    {save && (
      <Button type="submit" form={save.formId} variant="contained" color={save.color} disabled={save.disabled}>
        Save
      </Button>
    )}
  </Stack>
)
