import { metatypes, MetatypeType } from "#data/biology/metatypeData.ts"
import type { EntityWithBiology } from "#data/entities/traits/entityWithBiology.ts"
import { isEntityWithBiology } from "#data/entities/traits/entityWithBiology.ts"
import { awakenings, AwakeningType } from "#data/magic/awakeningType.ts"
import { createMemoizedSelector } from "#state/reselect/selectorUtils.ts"
import { ViewerStateSelectors } from "#state/runner/viewerSelector.ts"

type BiologyData = EntityWithBiology["biology"]

export namespace BiologySelectors {
  export const select = createMemoizedSelector(
    ViewerStateSelectors.selectEntity,
    (entity): BiologyData => {
      if (isEntityWithBiology(entity)) return entity.biology

      return {
        metatype: MetatypeType.Other,
        awakening: AwakeningType.None,
        age: null,
        gender: null,
        height: null,
        weight: null,
      }
    },
  )

  export const selectMetatype = createMemoizedSelector(
    select,
    (biology) => biology.metatype,
  )

  export const selectAwakening = createMemoizedSelector(
    select,
    (biology) => biology.awakening,
  )

  export const selectMetatypeInfo = createMemoizedSelector(
    selectMetatype,
    (metatype) => metatypes[metatype],
  )

  export const selectAwakeningInfo = createMemoizedSelector(
    selectAwakening,
    (awakening) => awakenings[awakening],
  )

  export const selectIsAiMetaType = createMemoizedSelector(
    selectMetatypeInfo,
    (metatype) => metatype.name === MetatypeType.AI,
  )
}
