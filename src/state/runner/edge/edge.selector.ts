import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { createMemoizedSelector, injectOption } from "#state/reselect/selectorUtils.ts"
import { AttrSelectors } from "#state/runner/attributes/attributes.selector.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

export namespace EdgeSelectors {
  export const selectMax = injectOption(AttrSelectors.selectRawValue, { attr: AttributeKey.edge })

  export const selectCurrent = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.edge.current,
  )
}
