import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { useFocusBondingCostLabel } from "#app/hooks/items/types/magical/useFocusBondingCostLabel.ts"
import type { FocusData } from "#data/items/magicalData.ts"

interface FocusBondingHintProps {
  focus: Pick<FocusData, "focusType" | "rating" | "bonded">
}

/** Under a Focus's fields: what Bonding it costs, or that it's locked while Bonded. */
export const FocusBondingHint: FC<FocusBondingHintProps> = ({ focus }) => {
  const bondingCostLabel = useFocusBondingCostLabel()

  return (
    <Typography variant="body2" sx={{ color: "text.secondary" }}>
      {focus.bonded
        ? "Bonded. Unbond the focus to change its type, Force, or link."
        : `Bonding costs ${bondingCostLabel(focus)}.`}
    </Typography>
  )
}
