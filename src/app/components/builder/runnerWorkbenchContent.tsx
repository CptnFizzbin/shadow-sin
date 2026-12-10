import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import { RiMenuLine } from "@remixicon/react"
import { useNavigate } from "@tanstack/react-router"
import type { FC } from "react"
import { useMemo, useState } from "react"

import { ExportRunnerButton } from "#app/components/system/exportImport/exportRunnerButton.tsx"
import { EditorNavDrawer } from "#app/components/ui/nav/builder/editorNavDrawer.tsx"
import { EditorPageNav } from "#app/components/ui/nav/builder/editorPageNav.tsx"
import { getVisibleTabOrder } from "#app/components/ui/nav/builder/editorTabId.ts"
import { EditorTabs } from "#app/components/ui/nav/builder/editorTabs.tsx"
import { useEditorTabNavigation } from "#app/hooks/builder/nav/useEditorTabNavigation.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { BuilderSectionId } from "#state/builder/builderSectionId.ts"
import { BuilderActions } from "#state/builder/builderStore.actions.ts"
import { BiologySelectors } from "#state/runner/biology/biology.selector.ts"
import { RunnerActions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { SwipeSurface } from "#ui/gestures/swipeSurface.tsx"

import { BuildPointsSummary } from "./buildPoints/summary/buildPointsSummary.tsx"
import { BuilderImportButton } from "./builderImportButton.tsx"
import type { RunnerWorkbenchMode } from "./runnerWorkbenchConfig.ts"
import { runnerWorkbenchConfigs } from "./runnerWorkbenchConfig.ts"

interface RunnerWorkbenchContentProps {
  mode: RunnerWorkbenchMode
}

export const RunnerWorkbenchContent: FC<RunnerWorkbenchContentProps> = ({ mode }) => {
  const { tabOrder: modeTabOrder, tabComponents, resetLabel, showBuildPoints } = runnerWorkbenchConfigs[mode]

  const [navDrawerOpen, setNavDrawerOpen] = useState(false)

  const dispatch = useRunnerStoreDispatch()
  const navigate = useNavigate()

  const awakening = useRunnerSelector(BiologySelectors.selectAwakening)
  const tabOrder = useMemo(() => getVisibleTabOrder(modeTabOrder, awakening), [modeTabOrder, awakening])

  const onCancel = () => {
    navigate({ to: "/" })
  }

  // TODO: Revert does nothing in the Editor yet; it should restore the Runner as it was when the Editor opened.
  const onReset = () => {
    if (mode === "builder") dispatch(BuilderActions.reset())
  }

  const loadRunner = (runner: RunnerData) => {
    dispatch(RunnerActions.load(runner))
  }

  const {
    activeTab,
    setActiveTab,
    isFirst,
    isLast,
    nextTab,
    prevTab,
    goToFinalize,
  } = useEditorTabNavigation(tabOrder, BuilderSectionId.profile)

  const ActiveTabComponent = tabComponents[activeTab]

  return (
    <Stack>
      <Stack direction="row" sx={{ justifyContent: "space-between" }}>
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Stack direction="row">
          <BuilderImportButton onImport={loadRunner} />
          <ExportRunnerButton />

          <Button
            variant="outlined"
            color="warning"
            size="small"
            onClick={onReset}
          >
            {resetLabel}
          </Button>
        </Stack>
      </Stack>

      <Box sx={{ display: "flex", alignItems: "center" }}>
        <EditorTabs value={activeTab} tabOrder={tabOrder} onChange={setActiveTab} />

        <IconButton
          onClick={() => setNavDrawerOpen(true)}
          aria-label="Open page menu"
          sx={{ flexShrink: 0 }}
        >
          <RiMenuLine />
        </IconButton>
      </Box>

      <EditorNavDrawer
        open={navDrawerOpen}
        onClose={() => setNavDrawerOpen(false)}
        value={activeTab}
        tabOrder={tabOrder}
        onSelect={setActiveTab}
      />

      {showBuildPoints && <BuildPointsSummary />}

      <SwipeSurface onSwipeRightToLeft={nextTab} onSwipeLeftToRight={prevTab}>
        <Stack>
          <EditorPageNav
            value={activeTab}
            isFirst={isFirst}
            isLast={isLast}
            onPrev={prevTab}
            onNext={nextTab}
            onFinalize={goToFinalize}
          />

          {ActiveTabComponent && <ActiveTabComponent />}
        </Stack>
      </SwipeSurface>
    </Stack>
  )
}
