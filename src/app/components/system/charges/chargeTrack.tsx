import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { RiAddLine, RiSubtractLine } from "@remixicon/react"
import type { FC } from "react"

import { DamageTrackCell } from "#app/components/system/damage/damageTrack.tsx"
import type { UsageTrack } from "#data/entities/usageTrack.ts"

/** Past this many charges a row of boxes gets unwieldy, so the track shows as a counter instead. */
const maxChargeBoxes = 12

export interface ChargeTrackProps {
  charges: UsageTrack
  /** Called with the new number of charges used. */
  onChange: (used: number) => void
}

/**
 * An Item's Charges: one box per charge, filled for each charge remaining. Tapping a box sets the
 * remaining count to it, and tapping the last filled box spends it. A track too long for boxes
 * shows its remaining count with spend and restore buttons instead.
 */
export const ChargeTrack: FC<ChargeTrackProps> = ({ charges, onChange }) => {
  const label = charges.label || "Charges"
  const remaining = charges.max - charges.used
  const setRemaining = (value: number) => onChange(charges.max - value)

  const toggleBox = (value: number) => {
    setRemaining(value === remaining ? value - 1 : value)
  }

  if (charges.max > maxChargeBoxes) {
    return (
      <Stack direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
        <Typography sx={{ fontSize: "0.7rem", color: "text.secondary" }}>{label}</Typography>
        <IconButton
          size="small"
          aria-label={`Spend one of ${label}`}
          disabled={remaining <= 0}
          onClick={(event) => {
            event.stopPropagation()
            setRemaining(remaining - 1)
          }}
        >
          <RiSubtractLine size={16} />
        </IconButton>
        <Typography>{remaining}/{charges.max}</Typography>
        <IconButton
          size="small"
          aria-label={`Restore one of ${label}`}
          disabled={remaining >= charges.max}
          onClick={(event) => {
            event.stopPropagation()
            setRemaining(remaining + 1)
          }}
        >
          <RiAddLine size={16} />
        </IconButton>
      </Stack>
    )
  }

  return (
    <Stack sx={{ gap: 0.5 }}>
      <Typography sx={{ fontSize: "0.7rem", color: "text.secondary" }}>
        {label} {remaining}/{charges.max}
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
        {Array.from({ length: charges.max }, (_, index) => index + 1).map((value) => (
          <DamageTrackCell
            key={value}
            filled={value <= remaining}
            aria-label={`${label} ${value}`}
            onClick={() => toggleBox(value)}
            sx={{ width: 32, height: 32, flexShrink: 0 }}
          >
            &nbsp;
          </DamageTrackCell>
        ))}
      </Box>
    </Stack>
  )
}
