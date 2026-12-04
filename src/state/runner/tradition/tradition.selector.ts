import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

export namespace TraditionSelectors {
  export const select = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.tradition,
  )

  /** Whether the Runner's tradition is possession-based; false when there is no tradition or the flag is unset. */
  export const selectPossessionBased = createMemoizedSelector(
    select,
    (tradition) => tradition?.possessionBased ?? false,
  )
}
