import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { EntityDamage } from "#data/entities/entityData.ts"
import type { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { EntityWithServices } from "#data/entities/traits/entityWithServices.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

/**
 * A Sprite's Rating is its Force, and is shown as "Force". Its `spriteType` is free text: ShadowSIN doesn't limit it to a
 * fixed list of sprite types.
 */
export type SpriteData = EntityWithRating & EntityWithServices & Partial<TypedAs<"spriteType", string>> & {
  kind: EntityKind.sprite
  id: string
  name: string

  source?: {
    book: string
    page: number
  }

  notes?: string

  damage: EntityDamage<DamageTrackKey.matrix>
}
