import { configureStore } from "@reduxjs/toolkit"
import { Provider, useSelector, useStore } from "react-redux"

import type { ItemCatalog } from "#data/items/itemUtils.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { getItemCatalog } from "#data/runner/runnerData.ts"

import type { BuilderState } from "./builder/builderStore.state.ts"
import { builderStateFactory, builderStoreReducer } from "./builder/builderStore.state.ts"
import { itemsRootReducer } from "./items/items.state.ts"
import { runnerRootReducer } from "./runner/runnerStore.reducer.ts"

/**
 * The Redux state shape shared by the Viewer, Builder and Editor. Each mount of one of them gets its
 * own store holding the one Runner it opens; `items` is that Runner's canonical Item catalog (see
 * ADR-0029).
 */
export interface RunnerState {
  mode: "viewer" | "editor" | "builder"

  runner: RunnerData

  items: ItemCatalog

  builder: null | BuilderState
}

export const createRunnerStateStore = (config: {
  mode: RunnerState["mode"]
  runner: RunnerData
  onChange?: (state: RunnerState) => void
}) => {
  const preloadedState: RunnerState = {
    mode: config.mode,
    runner: config.runner,
    items: getItemCatalog(config.runner),
    builder: config.mode === "builder" ? builderStateFactory() : null,
  }

  const store = configureStore<RunnerState>({
    preloadedState: preloadedState,

    reducer: {
      mode: () => preloadedState.mode,

      runner: runnerRootReducer,
      items: itemsRootReducer,

      builder: (state = null, action) => {
        if (state === null) return null
        return builderStoreReducer(state, action)
      },
    },
  })

  store.subscribe(() => {
    if (!config.onChange) return
    config.onChange(store.getState())
  })

  return store
}

export type RunnerStateStore = ReturnType<typeof createRunnerStateStore>
export const useRunnerStateStore = useStore.withTypes<RunnerStateStore>()

export type RunnerStateDispatch = RunnerStateStore["dispatch"]

export const useRunnerState = useSelector.withTypes<RunnerState>()

export const RunnerStateProvider = Provider
