import type { FC } from "react"

import { CardElementAttributeBlock } from "#app/components/ui/cards/entityCard/elements/cardElementAttributeBlock.tsx"
import { CardElementDamageTrack } from "#app/components/ui/cards/entityCard/elements/cardElementDamageTrack.tsx"
import { CardElementNotes } from "#app/components/ui/cards/entityCard/elements/cardElementNotes.tsx"
import { CardElementPowerList } from "#app/components/ui/cards/entityCard/elements/cardElementPowerList.tsx"
import { CardElementSkillList } from "#app/components/ui/cards/entityCard/elements/cardElementSkillList.tsx"
import { CardElementSubType } from "#app/components/ui/cards/entityCard/elements/cardElementSubType.tsx"
import type { EntityCardProps } from "#app/components/ui/cards/entityCard/entityCard.tsx"
import { EntityCard } from "#app/components/ui/cards/entityCard/entityCard.tsx"
import { EntityCardElements } from "#app/components/ui/cards/entityCard/entityCardElements.tsx"
import type { EntityKind } from "#data/entities/entityKind.ts"

interface SpiritCardProps extends Omit<EntityCardProps, "entity"> {
  id: string
  name: string
  /** `EntityKind.spirit` via `SpiritCard`, `EntityKind.sprite` via `SpriteCard` — see below. */
  kind: EntityKind.spirit | EntityKind.sprite
}

/**
 * Category tier from ADR-0010 for Spirit and Sprite — both conjured/compiled beings with a stat
 * block, a Rating shown as Force, and Services owed. It takes only the Entity's `id`, `name` and `kind`
 * rather than the whole Entity, and doesn't re-expose `EntityCard`'s Rating, Source or Effects elements:
 * callers show Force through `Stat`, and neither kind has Effects. `SkillList`/`PowerList`/`AttributeBlock`/`Notes` are this tier's own incremental
 * elements; `DamageTrack` is `CardElementDamageTrack`, shared with `ItemCard`'s Vehicle usage
 * rather than owned by either tier (see the feature doc). `SpriteCard` (below) shares this exact
 * shape.
 */
const SpiritCardRoot: FC<SpiritCardProps> = ({ id, name, kind, children, ...props }) => (
  <EntityCard entity={{ id, name, kind }} {...props}>
    {children}
  </EntityCard>
)

SpiritCardRoot.displayName = "SpiritCard"

export const SpiritCard = Object.assign(
  SpiritCardRoot,
  {
    Title: EntityCardElements.Title,
    Stat: EntityCardElements.Stat,
    Action: EntityCardElements.Action,
    SubType: CardElementSubType,
    DamageTrack: CardElementDamageTrack,
    SkillList: CardElementSkillList,
    PowerList: CardElementPowerList,
    AttributeBlock: CardElementAttributeBlock,
    Notes: CardElementNotes,
  },
  { Layout: EntityCard.Layout },
)

/** Sprite's card shares `SpiritCard`'s exact shape (see the feature doc) — no incremental elements of its own. */
export const SpriteCard = SpiritCard
