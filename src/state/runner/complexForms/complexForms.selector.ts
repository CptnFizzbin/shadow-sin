import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { AwakeningType } from "#data/magic/awakeningType.ts"
import { createMemoizedSelector, injectOption } from "#state/reselect/selectorUtils.ts"
import { AttrSelectors } from "#state/runner/attributes/attributes.selector.ts"
import { BiologySelectors } from "#state/runner/biology/biology.selector.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

export namespace ComplexFormsSelectors {
  export const selectAll = createMemoizedSelector(
    ViewerStateSelectors.selectRunner,
    (runner) => runner.complexForms,
  )

  /** {@link selectAll}, or empty for a runner who isn't a Technomancer. */
  export const selectVisible = createMemoizedSelector(
    BiologySelectors.selectAwakening,
    selectAll,
    (awakening, complexForms) => awakening === AwakeningType.Technomancer ? complexForms : [],
  )

  /** Maximum number of Complex Forms a Technomancer can run at once — twice their Logic. */
  export const selectMax = createMemoizedSelector(
    injectOption(AttrSelectors.selectRawValue, { attr: AttributeKey.logic }),
    (logic) => logic * 2,
  )
}
