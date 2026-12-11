import List from "@mui/material/List"
import ListItem from "@mui/material/ListItem"
import ListItemButton from "@mui/material/ListItemButton"
import ListItemText from "@mui/material/ListItemText"
import Paper from "@mui/material/Paper"
import { RiArrowRightSLine } from "@remixicon/react"
import type { FC } from "react"

import { GameEffectTypeOptions } from "#data/gameEffects/gameEffectTypeOptions.ts"

interface EffectTypeStepProps {
  selectedType: string
  onSelectType: (effectType: string) => void
}

/** Wizard step 1: one row per kind of effect. */
export const EffectTypeStep: FC<EffectTypeStepProps> = ({ selectedType, onSelectType }) => (
  <Paper>
    <List disablePadding>
      {GameEffectTypeOptions.map((option, index) => (
        <ListItem
          key={option.value}
          disablePadding
          divider={index < GameEffectTypeOptions.length - 1}
          secondaryAction={(
            <RiArrowRightSLine size={18} style={{ color: "var(--mui-palette-text-secondary)" }} />
          )}
        >
          <ListItemButton
            selected={option.value === selectedType}
            onClick={() => onSelectType(option.value)}
            sx={{ minHeight: 48 }}
          >
            <ListItemText primary={option.label} />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  </Paper>
)
