import type { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import type { EntityWithEffects } from "#data/entities/traits/entityWithEffects.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { EntityWithSource } from "#data/entities/traits/entityWithSource.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"

export type ComplexFormData =
  & EntityOf<EntityKind.complexForm>
  & EntityWithText
  & EntityWithSource
  & EntityWithEffects
  & EntityWithRating
