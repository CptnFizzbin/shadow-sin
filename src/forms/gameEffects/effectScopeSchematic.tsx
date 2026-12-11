import Box from "@mui/material/Box"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import type { EffectScope } from "#data/gameEffects/effectScope.ts"

import type { ScopeSchematicBox } from "./effectScopeCoverage.ts"
import { scopeCoverage } from "./effectScopeCoverage.ts"

const boxLabels: Record<ScopeSchematicBox, string> = {
  root: "Root",
  parent: "Parent",
  self: "Self",
  children: "Children",
  siblings: "Siblings",
}

const SchematicBox: FC<{ box: ScopeSchematicBox, covered: boolean }> = ({ box, covered }) => (
  <Box
    aria-label={`${boxLabels[box]}${covered ? " (covered)" : ""}`}
    sx={{
      flex: 1,
      p: 1,
      border: "1px solid",
      borderColor: covered ? "primary.main" : "divider",
      borderRadius: 1,
      bgcolor: covered ? "rgba(var(--mui-palette-primary-mainChannel) / 0.2)" : undefined,
      textAlign: "center",
    }}
  >
    <Typography variant="body2" sx={{ color: covered ? "primary.main" : "text.secondary" }}>
      {boxLabels[box]}
    </Typography>
  </Box>
)

interface EffectScopeSchematicProps {
  scope: EffectScope | undefined
}

/** A fixed, abstract picture of the item positions a Scope can reach, highlighting those `scope` covers. */
export const EffectScopeSchematic: FC<EffectScopeSchematicProps> = ({ scope }) => {
  const covered = scopeCoverage(scope)
  const isCovered = (box: ScopeSchematicBox) => covered.includes(box)

  return (
    <Stack aria-label="Scope schematic">
      <SchematicBox box="root" covered={isCovered("root")} />
      <Stack sx={{ pl: 2 }}>
        <SchematicBox box="parent" covered={isCovered("parent")} />
        <Stack direction="row" sx={{ pl: 2 }}>
          <SchematicBox box="self" covered={isCovered("self")} />
          <SchematicBox box="siblings" covered={isCovered("siblings")} />
        </Stack>
        <Stack sx={{ pl: 4 }}>
          <SchematicBox box="children" covered={isCovered("children")} />
        </Stack>
      </Stack>
    </Stack>
  )
}
