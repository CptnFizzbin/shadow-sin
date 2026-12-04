import Box from "@mui/material/Box"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { AttributeLabels } from "#data/attributes/attributeKey.ts"
import type { SpiritType } from "#data/magic/spiritData.ts"
import { SpiritTypeLabels } from "#data/magic/spiritData.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { TraditionSelectors } from "#state/runner/tradition/tradition.selector.ts"

interface TraditionDisplayProps {
  /** Whether to include the tradition's spirit information: how its spirits manifest and its spirit associations. */
  showSpiritInfo: boolean
}

// Overline's default line height (2.66) makes the stacked labels too tall on narrow screens.
const labelSx = { display: "block", lineHeight: 1.6 } as const

export const TraditionDisplay: FC<TraditionDisplayProps> = ({ showSpiritInfo }) => {
  const tradition = useRunnerSelector(TraditionSelectors.select)

  if (!tradition) {
    return (
      <Paper sx={{ p: 2, textAlign: "center", borderStyle: "dashed" }}>
        <Typography color="text.secondary">No Tradition Defined</Typography>
      </Paper>
    )
  }

  return (
    <Paper sx={{
      p: { xs: 1, sm: 2 },
      background: "linear-gradient(135deg, var(--mui-palette-background-paper) 0%, var(--mui-palette-background-default) 100%)",
    }}
    >
      <Stack sx={{ gap: { xs: 1, sm: 2 } }}>
        <Stack
          direction="row"
          sx={{ justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", columnGap: 2, rowGap: 1 }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="overline" color="primary" sx={{ ...labelSx, fontWeight: "bold" }}>
              Tradition
            </Typography>
            <Typography>
              {tradition.name}
            </Typography>
            {tradition.concept && (
              <Typography variant="body2" color="text.secondary">
                {tradition.concept}
              </Typography>
            )}
          </Box>
          <Box>
            <Typography variant="overline" color="text.secondary" sx={labelSx}>
              Drain
            </Typography>
            <Typography>
              {AttributeLabels[tradition.drainAttribute]}
            </Typography>
          </Box>
          {showSpiritInfo && (
            <Box>
              <Typography variant="overline" color="text.secondary" sx={labelSx}>
                Spirits
              </Typography>
              <Typography>
                {tradition.possessionBased ? "Possession" : "Materialization"}
              </Typography>
            </Box>
          )}
        </Stack>

        {showSpiritInfo && (
          <Box>
            <Typography variant="overline" color="text.secondary" sx={{ ...labelSx, mb: 0.5 }}>
              Spirit Associations
            </Typography>
            <Box sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", md: "repeat(5, 1fr)" },
              gap: { xs: 0.5, sm: 1 },
            }}
            >
              {(Object.entries(tradition.spiritTypes) as [string, SpiritType][]).map(([category, type]) => (
                <Box
                  key={category}
                  sx={{
                    px: { xs: 1, sm: 1.5 },
                    py: { xs: 0.25, sm: 0.75 },
                    borderRadius: 1,
                    bgcolor: "background.default",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", textTransform: "capitalize" }}
                  >
                    {category}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "medium" }}>
                    {SpiritTypeLabels[type]}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </Stack>
    </Paper>
  )
}
