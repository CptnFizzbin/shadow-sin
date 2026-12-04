import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import Typography from "@mui/material/Typography"
import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"

import { SpellsViewerSection } from "#app/components/runner/awakenings/magician/viewer/spells/spellsViewerSection.tsx"
import { SpiritList } from "#app/components/runner/awakenings/magician/viewer/spirits/spiritList.tsx"
import { TraditionDisplay } from "#app/components/runner/awakenings/magician/viewer/traditionDisplay.tsx"
import { AwakeningType } from "#data/magic/awakeningType.ts"
import { BiologySelectors } from "#state/runner/biology/biology.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { SectionHeader } from "#ui/text/sectionHeader.tsx"

type MagicTabValue = "spells" | "spirits"

export const Route = createFileRoute("/$runnerId/_viewer/magic")({
  component: RouteComponent,
})

function RouteComponent() {
  const [activeTab, setActiveTab] = useState<MagicTabValue>("spells")
  const awakening = useRunnerSelector(BiologySelectors.selectAwakening)
  const isMagician =
    awakening === AwakeningType.Magician || awakening === AwakeningType.MysticAdept

  if (!isMagician) {
    return (
      <Paper sx={{ padding: 2 }}>
        <Typography color="text.secondary" sx={{ textAlign: "center" }}>
          This runner is not awakened as a magician.
        </Typography>
      </Paper>
    )
  }

  return (
    <Stack>
      <SectionHeader>Magic</SectionHeader>

      <Paper sx={{ margin: -1, marginBottom: 0 }} variant="elevation">
        <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value as MagicTabValue)} variant="fullWidth">
          <Tab value="spells" label="Spells" />
          <Tab value="spirits" label="Spirits" />
        </Tabs>
      </Paper>

      <TraditionDisplay showSpiritInfo={activeTab === "spirits"} />

      {activeTab === "spells" && <SpellsViewerSection />}
      {activeTab === "spirits" && <SpiritList />}
    </Stack>
  )
}
