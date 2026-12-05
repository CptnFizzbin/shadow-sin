import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import type { EntityMatrixPresence } from "#data/matrix/matrixNodeData.ts"
import type { SourceData } from "#data/source/sourceData.ts"

import type { DamageTrackKey } from "./damageTrackKey.ts"
import type { EntityKind } from "./entityKind.ts"

/**
 * A generic, per-track damage container — e.g. `{ physical, stun }` for a Spirit, `{ matrix }`
 * for a Sprite. Narrow `TTrack` to the specific tracks an entity type uses, e.g.
 * `EntityDamage<DamageTrackKey.matrix>` or `EntityDamage<DamageTrackKey.physical | DamageTrackKey.stun>`.
 */
export type EntityDamage<TTrack extends DamageTrackKey = DamageTrackKey> = { [track in TTrack]: number }

/**
 * Base interface for anything with a stat block or effects it can contribute — Item, Quality,
 * Spell, Adept Power, MatrixNode, etc. See GLOSSARY.md's Entity glossary entry. A Rating is not part
 * of it: types that have one take `EntityWithRating`.
 */
export interface EntityData {
  kind: EntityKind
  id: string
  name: string
  description?: string
  source?: SourceData
  effects?: GameEffectData[]
  /**
   * The Entity's Matrix presence (see {@link EntityMatrixPresence}). Absent means its type's default —
   * see `getDefaultMatrixPresence`.
   */
  matrix?: EntityMatrixPresence
}
