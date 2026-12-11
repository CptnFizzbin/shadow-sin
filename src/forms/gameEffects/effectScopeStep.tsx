import List from "@mui/material/List"
import ListItem from "@mui/material/ListItem"
import ListItemButton from "@mui/material/ListItemButton"
import ListItemText from "@mui/material/ListItemText"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import type { FC } from "react"

import type { EffectScope } from "#data/gameEffects/effectScope.ts"

import { isSameScopeSelection, scopePresets } from "./effectScopeCoverage.ts"
import { EffectScopeSchematic } from "./effectScopeSchematic.tsx"

interface EffectScopeStepProps {
  scope: EffectScope | undefined
  onSelectScope: (scope: EffectScope) => void
}

/** Wizard step 3: which items the effect reaches, picked from named Scopes and shown on the schematic. */
export const EffectScopeStep: FC<EffectScopeStepProps> = ({ scope, onSelectScope }) => (
  <Stack>
    <EffectScopeSchematic scope={scope} />
    <Paper>
      <List disablePadding>
        {scopePresets.map((preset, index) => (
          <ListItem key={preset.label} disablePadding divider={index < scopePresets.length - 1}>
            <ListItemButton
              selected={isSameScopeSelection(scope, preset.scope)}
              onClick={() => onSelectScope(preset.scope)}
              sx={{ minHeight: 48 }}
            >
              <ListItemText primary={preset.label} secondary={preset.description} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Paper>
  </Stack>
)
