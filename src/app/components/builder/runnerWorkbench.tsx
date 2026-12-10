import type { FC } from "react"

import { ItemActionsDialogProvider } from "#app/components/entities/items/actions/itemActionsDialogProvider.tsx"
import { AddItemDialogProvider } from "#app/components/entities/items/dialogs/addItemDialogProvider.tsx"
import { RunnerEntityProvider } from "#state/runner/runnerEntityProvider.tsx"
import type { RunnerStateStore } from "#state/runnerState.ts"
import { RunnerStateProvider } from "#state/runnerState.ts"

import type { RunnerWorkbenchMode } from "./runnerWorkbenchConfig.ts"
import { RunnerWorkbenchContent } from "./runnerWorkbenchContent.tsx"

interface RunnerWorkbenchProps {
  mode: RunnerWorkbenchMode
  store: RunnerStateStore
}

/**
 * Hosts the tabbed Builder or Editor UI for a Runner store.
 *
 * @param mode - which of the Builder or Editor to present
 * @param store - the Runner store the UI reads and writes
 */
export const RunnerWorkbench: FC<RunnerWorkbenchProps> = ({ mode, store }) => (
  <RunnerStateProvider store={store}>
    <RunnerEntityProvider>
      <AddItemDialogProvider>
        <ItemActionsDialogProvider>
          <RunnerWorkbenchContent mode={mode} />
        </ItemActionsDialogProvider>
      </AddItemDialogProvider>
    </RunnerEntityProvider>
  </RunnerStateProvider>
)
