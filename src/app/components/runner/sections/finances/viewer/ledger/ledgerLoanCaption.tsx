import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import { RiPencilLine } from "@remixicon/react"
import type { FC } from "react"

interface LedgerLoanCaptionProps {
  description: string
  /** Opens the Loan's details for editing; omitted for a Loan not opened yet. */
  onEdit?: () => void
}

/** The line under a Loan's balance: its rate and monthly interest, and a button to edit the Loan. */
export const LedgerLoanCaption: FC<LedgerLoanCaptionProps> = ({ description, onEdit }) => (
  <Stack component="span" direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
    {description}
    {onEdit && (
      <IconButton size="small" aria-label="Edit loan" onClick={onEdit}>
        <RiPencilLine size={14} />
      </IconButton>
    )}
  </Stack>
)
