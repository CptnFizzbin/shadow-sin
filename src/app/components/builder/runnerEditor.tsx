import type { FC } from "react"
import { useMemo } from "react"

import { toJsonValue } from "#common/json/jsonUtils.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { createRunnerStateStore } from "#state/runnerState.ts"
import { LocalStorageProvider } from "#state/storage/providers/localStorageProvider.ts"
import { toRunnerData } from "#state/toRunnerData.ts"

import { RunnerWorkbench } from "./runnerWorkbench.tsx"

const runnerStorage = LocalStorageProvider.getStorage()

interface RunnerEditorProps {
  runner: RunnerData
}

export const RunnerEditor: FC<RunnerEditorProps> = ({ runner }) => {
  const store = useMemo(() => {
    return createRunnerStateStore({
      mode: "editor",
      runner: runner,
      onChange: async (state) => {
        try {
          const data: RunnerData = toRunnerData(state)
          await runnerStorage.setItem(`editor/${runner.id}`, toJsonValue(data))
        } catch (error) {
          console.error("Failed to save runner sheet.", error)
        }
      },
    })
  }, [runner])

  return <RunnerWorkbench mode="editor" store={store} />
}
