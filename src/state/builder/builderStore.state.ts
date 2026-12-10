import { createReducer } from "@reduxjs/toolkit"

import { BuilderActions } from "./builderStore.actions.ts"

export interface BuilderState {
  nuyen: {
    starting: null | number
  }
}

export const builderStateFactory = (): BuilderState => {
  return {
    nuyen: {
      starting: null,
    },
  }
}

export const builderStoreReducer = createReducer<BuilderState>(builderStateFactory(), (builder) => {
  builder
    .addCase(BuilderActions.reset, () => builderStateFactory())
    .addCase(BuilderActions.setState, (_state, action) => action.payload)
    .addCase(BuilderActions.nuyen.setStartingNuyen, (state, action) => {
      state.nuyen.starting = action.payload ?? null
    })
})
