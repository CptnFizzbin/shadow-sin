import { NullUuid } from "#common/uuid/uuidUtils.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { useRunnerStateStore } from "#state/runnerState.ts"
import { toRunnerData } from "#state/toRunnerData.ts"

import { useRunnerManager } from "./useRunnerManager.ts"

/**
 * Returns a function that persists the open Runner's current state, assigning it an id if it
 * has none yet.
 *
 * @returns an async function resolving to the saved Runner's id
 */
export const useSaveRunner = (): (() => Promise<RunnerData["id"]>) => {
  const store = useRunnerStateStore()
  const runnerManager = useRunnerManager()

  return async () => {
    const state = store.getState()
    const runnerId = state.runner.id === NullUuid ? crypto.randomUUID() : state.runner.id

    await runnerManager.saveRunner(toRunnerData({ ...state, runner: { ...state.runner, id: runnerId } }))
    return runnerId
  }
}
