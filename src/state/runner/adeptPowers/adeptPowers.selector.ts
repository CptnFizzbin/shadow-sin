import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

export namespace AdeptPowersSelectors {
  export const selectAll = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.adeptPowers,
  )

  /** Power points spent across every staged Adept Power, summed as `costPerRating * rating`. */
  export const selectUsed = createMemoizedSelector(
    selectAll,
    (powers) => powers.reduce((total, power) => total + power.costPerRating * power.rating, 0),
  )
}
