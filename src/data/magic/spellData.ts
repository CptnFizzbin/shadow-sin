import { z } from "zod"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import type { EntityWithEffects } from "#data/entities/traits/entityWithEffects.ts"
import type { EntityWithSource } from "#data/entities/traits/entityWithSource.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"
import { GameEffectDataSchema } from "#data/gameEffects/gameEffectData.ts"
import { SourceDataSchema } from "#data/source/sourceData.ts"

export enum SpellType {
  Physical = "Physical",
  Mana = "Mana",
}

export enum SpellRange {
  Touch = "Touch",
  LoS = "LoS",
  LoSArea = "LoS (A)",
}

export enum SpellDamage {
  Physical = "Physical",
  Stun = "Stun",
}

export enum SpellCategory {
  Combat = "Combat",
  Detection = "Detection",
  Health = "Health",
  Illusion = "Illusion",
  Manipulation = "Manipulation",
}

export enum SpellDuration {
  Instantaneous = "Instantaneous",
  Sustained = "Sustained",
  Permanent = "Permanent",
}

export enum SpellDrainType {
  Force = "Force",
  Fixed = "Fixed",
}

/** Who a sustained Spell is cast on — only a Spell sustained on its caster grants them its Game Effects. */
export enum SpellSustainTarget {
  Self = "Self",
  Other = "Other",
}

/** The fields only a Spell has. */
type EntityWithFieldsForSpell = {
  range: SpellRange
  /** Whether a damaging Spell deals Physical or Stun damage. */
  damageType: SpellDamage
  drain: {
    type: SpellDrainType
    value: number
  }
  dealsDamage: boolean
  duration: SpellDuration
  threshold?: string
  voluntaryTargetsOnly: boolean
  sustained?: boolean
  /** Who the Spell is sustained on; absent means `Self`. */
  sustainedOn?: SpellSustainTarget
  /**
   * The id of the Sustaining Focus holding the Spell while it is sustained, or `null` (or absent)
   * when the caster sustains it themselves.
   */
  sustainedBy?: string | null
}

export type SpellData =
  & EntityOf<EntityKind.spell>
  & TypedAs<"spellType", SpellType>
  & TypedAs<"category", SpellCategory>
  & EntityWithText
  & EntityWithSource
  & EntityWithEffects
  & EntityWithFieldsForSpell

export const SpellDataSchema = z.object({
  kind: z.literal(EntityKind.spell),
  id: z.uuid(),
  name: z.string().min(1, "Name is required"),
  spellType: z.enum(SpellType),
  range: z.enum(SpellRange),
  damageType: z.enum(SpellDamage),
  category: z.enum(SpellCategory),
  drain: z.object({
    type: z.enum(SpellDrainType),
    value: z.number().int(),
  }),
  dealsDamage: z.boolean(),
  duration: z.enum(SpellDuration),
  threshold: z.string().optional(),
  voluntaryTargetsOnly: z.boolean(),
  description: z.string().optional(),
  notes: z.string().optional(),
  source: SourceDataSchema.optional(),
  effects: GameEffectDataSchema.array().optional(),
  sustained: z.boolean().optional(),
  sustainedOn: z.enum(SpellSustainTarget).optional(),
  sustainedBy: z.uuid().nullable().optional(),
}) satisfies z.ZodType<SpellData>
