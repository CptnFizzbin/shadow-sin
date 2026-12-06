import { z } from "zod"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import type { EntityWithEffects } from "#data/entities/traits/entityWithEffects.ts"
import type { EntityWithSource } from "#data/entities/traits/entityWithSource.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"
import { GameEffectDataSchema } from "#data/gameEffects/gameEffectData.ts"
import { SourceDataSchema } from "#data/source/sourceData.ts"

export type RollType = "Opposed" | "Standard" | "Hidden"

export type SpiritPoolFormula =
  | { type: "force" }
  | { type: "force_plus", attribute: AttributeKey }

/** The fields only a Critter Power has. */
type EntityWithFieldsForCritterPower = {
  rollType?: RollType
  /** How many dice the Spirit rolls to use the power. Absent for a passive power. */
  spiritPool?: SpiritPoolFormula
  /** What the target rolls against an Opposed power. */
  targetPool?: string
}

/** A Critter Power: an innate ability of a Spirit, a metatype or another paranormal being. */
export type CritterPowerData =
  & EntityOf<EntityKind.critterPower>
  & EntityWithText
  & EntityWithSource
  & EntityWithEffects
  & EntityWithFieldsForCritterPower

const SpiritPoolFormulaSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("force") }),
  z.object({ type: z.literal("force_plus"), attribute: z.enum(AttributeKey) }),
]) satisfies z.ZodType<SpiritPoolFormula>

export const CritterPowerDataSchema = z.object({
  kind: z.literal(EntityKind.critterPower),
  id: z.uuid(),
  name: z.string().min(1, "Name is required"),
  rollType: z.enum(["Opposed", "Standard", "Hidden"]).optional(),
  spiritPool: SpiritPoolFormulaSchema.optional(),
  targetPool: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
  source: SourceDataSchema.optional(),
  effects: z.array(GameEffectDataSchema).optional(),
}) satisfies z.ZodType<CritterPowerData>
