import { createSelector } from "#state/reselect/selectorUtils.ts"

import type { BuilderState } from "./builderStore.state.ts"

/**
 * Namespaced access to `BuilderState`'s selectors (`Selectors.nuyen.selectStartingNuyen`).
 * Mirrors `Selectors` in `runnerStore.selector.ts`.
 */
export namespace BuilderStateSelectors {
  export const nuyen = {
    selectStartingNuyen: createSelector<BuilderState, number | null>((state) => {
      return state.nuyen.starting
    }),
  }
}
