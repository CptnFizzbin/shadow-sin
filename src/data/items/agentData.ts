import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { EntityWithAttrs } from "#data/entities/traits/entityWithAttrs.ts"
import type { EntityWithDamage } from "#data/entities/traits/entityWithDamage.ts"
import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { ItemData } from "./itemData.ts"
import type { CarryOnlyState } from "./itemState.ts"
import { ItemType } from "./itemType.ts"
import type { ProgramData } from "./programData.ts"
import { ProgramType } from "./programData.ts"

/**
 * An autonomous Program — an `Item`/`Program` subtype (`Entity → Item → Program → Agent`) that
 * carries its own `attributes` bag and Matrix damage track, rather than the single `rating` a
 * plain Program uses. See GLOSSARY.md's **Agent** glossary entry.
 */
export type AgentData =
  & ItemTraits<CarryOnlyState>
  & TypedAs<"itemType", ItemType.program>
  & TypedAs<"programType", ProgramType.agent>
  & EntityWithRating
  & EntityWithAttrs
  & EntityWithDamage<DamageTrackKey.matrix>

export function isAgentData(item: ItemData): item is AgentData {
  return item.itemType === ItemType.program && (item as ProgramData).programType === ProgramType.agent
}
