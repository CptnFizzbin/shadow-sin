import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { EntityDamage } from "#data/entities/entityData.ts"
import type { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { EntityWithServices } from "#data/entities/traits/entityWithServices.ts"

/** A Sprite's Rating is its Force, and is shown as "Force". */
export type SpriteData = EntityWithRating & EntityWithServices & {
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
