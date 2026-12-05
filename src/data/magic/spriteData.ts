import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import type { EntityWithDamage } from "#data/entities/traits/entityWithDamage.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { EntityWithServices } from "#data/entities/traits/entityWithServices.ts"
import type { EntityWithSource } from "#data/entities/traits/entityWithSource.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

/**
 * A Sprite's Rating is its Force, and is shown as "Force". Its `spriteType` is free text: ShadowSIN doesn't limit it to a
 * fixed list of sprite types.
 */
export type SpriteData =
  & EntityOf<EntityKind.sprite>
  & Partial<TypedAs<"spriteType", string>>
  & EntityWithText
  & EntityWithSource
  & EntityWithRating
  & EntityWithServices
  & EntityWithDamage<DamageTrackKey.matrix>
