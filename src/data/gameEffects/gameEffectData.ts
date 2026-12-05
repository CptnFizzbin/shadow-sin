import { z } from "zod"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import { SkillKey } from "#data/skills/skillKey.ts"

import type { EffectScope } from "./effectScope.ts"
import { EffectScopeSchema } from "./effectScope.ts"
import { GameEffectType } from "./gameEffectType.ts"

/**
 * Base interface for all game effects.
 */
export interface GameEffectData {
  type: GameEffectType | string
  /** One or several Pool Ids, Attributes, Skills or Damage Tracks (or `"all"` for pain tolerance) the effect modifies. */
  target?: string | string[]
  subTarget?: string
  /**
   * Which Item instance(s) the effect reaches. Omitted, it reaches the granting Item itself for an
   * Item source, and the whole Runner for any other source (which has no place in the Item tree).
   */
  scope?: EffectScope
  value: number
  /**
   * Stacking tags, e.g. `["focus"]`. Effects that share a tag don't stack: when several would
   * modify the same rating or dice pool, only the highest of them applies.
   */
  tags?: string[]
}

/**
 * Modifier for a specific attribute.
 */
export interface AttrModEffect extends GameEffectData {
  type: GameEffectType.attrMod
  target: AttributeKey | AttributeKey[]
}

/**
 * Modifier for a specific skill rating.
 */
export interface SkillModEffect extends GameEffectData {
  type: GameEffectType.skillMod
  target: SkillKey | SkillKey[]
}

/**
 * Modifier for a skill specialization.
 */
export interface SkillSpecializationModEffect extends GameEffectData {
  type: GameEffectType.skillSpecializationMod
  target: SkillKey | SkillKey[]
  subTarget: string
}

/**
 * Flat bonus to initiative score.
 */
export interface InitiativeBonusEffect extends GameEffectData {
  type: GameEffectType.initiativeBonus
}

/**
 * Flat bonus to recoil reduction.
 */
export interface RecoilReductionEffect extends GameEffectData {
  type: GameEffectType.recoilReduction
}

/**
 * Generic modifier for a named dice pool (see `DicePoolId`). With a `subTarget`, it only applies
 * when the pool is rolled for that spell category, spirit type, or weapon.
 */
export interface DicePoolModEffect extends GameEffectData {
  type: GameEffectType.dicePoolMod
  target: string | string[]
  subTarget?: string
}

/**
 * Bonus to initiative passes.
 */
export interface ExtraInitiativePassesEffect extends GameEffectData {
  type: GameEffectType.extraInitiativePasses
}

/**
 * Bonus to initiative dice pool (e.g. Wired Reflexes adds extra dice).
 */
export interface ExtraInitiativeDiceEffect extends GameEffectData {
  type: GameEffectType.extraInitiativeDice
}

/**
 * High Pain Tolerance: ignore the first `value` boxes of damage on the target
 * track when calculating wound modifiers. The wound interval is unchanged.
 * `value` must be positive (equal to the quality rating).
 */
export interface HighPainToleranceEffect extends GameEffectData {
  type: GameEffectType.highPainTolerance
  target: DamageTrackKey | "all" | (DamageTrackKey | "all")[]
}

/**
 * Low Pain Tolerance: shrinks the wound interval so wound penalties kick in
 * sooner. `value` must be negative (–1 → interval becomes 2 instead of 3).
 */
export interface LowPainToleranceEffect extends GameEffectData {
  type: GameEffectType.lowPainTolerance
  target: DamageTrackKey | "all" | (DamageTrackKey | "all")[]
}

/**
 * Mapped type for looking up concrete effect interfaces by their type enum.
 */
export type EffectByType = {
  [GameEffectType.attrMod]: AttrModEffect
  [GameEffectType.skillMod]: SkillModEffect
  [GameEffectType.skillSpecializationMod]: SkillSpecializationModEffect
  [GameEffectType.initiativeBonus]: InitiativeBonusEffect
  [GameEffectType.extraInitiativePasses]: ExtraInitiativePassesEffect
  [GameEffectType.extraInitiativeDice]: ExtraInitiativeDiceEffect
  [GameEffectType.highPainTolerance]: HighPainToleranceEffect
  [GameEffectType.lowPainTolerance]: LowPainToleranceEffect
  [GameEffectType.recoilReduction]: RecoilReductionEffect
  [GameEffectType.dicePoolMod]: DicePoolModEffect
}

const PainToleranceTargetSchema = z.union([z.enum(DamageTrackKey), z.literal("all")])

const InitiativeBonusSchema = z.object({
  type: z.literal(GameEffectType.initiativeBonus),
  target: z.union([z.string(), z.array(z.string())]).optional(),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const RecoilReductionSchema = z.object({
  type: z.literal(GameEffectType.recoilReduction),
  target: z.union([z.string(), z.array(z.string())]).optional(),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const DicePoolModSchema = z.object({
  type: z.literal(GameEffectType.dicePoolMod),
  target: z.union([z.string(), z.array(z.string())]),
  subTarget: z.string().optional(),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const AttrModSchema = z.object({
  type: z.literal(GameEffectType.attrMod),
  target: z.union([z.enum(AttributeKey), z.array(z.enum(AttributeKey))]),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const SkillModSchema = z.object({
  type: z.literal(GameEffectType.skillMod),
  target: z.union([z.enum(SkillKey), z.array(z.enum(SkillKey))]),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const SkillSpecializationModSchema = z.object({
  type: z.literal(GameEffectType.skillSpecializationMod),
  target: z.union([z.enum(SkillKey), z.array(z.enum(SkillKey))]),
  subTarget: z.string(),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const ExtraInitiativePassesSchema = z.object({
  type: z.literal(GameEffectType.extraInitiativePasses),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const ExtraInitiativeDiceSchema = z.object({
  type: z.literal(GameEffectType.extraInitiativeDice),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const HighPainToleranceSchema = z.object({
  type: z.literal(GameEffectType.highPainTolerance),
  target: z.union([PainToleranceTargetSchema, z.array(PainToleranceTargetSchema)]),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

const LowPainToleranceSchema = z.object({
  type: z.literal(GameEffectType.lowPainTolerance),
  target: z.union([PainToleranceTargetSchema, z.array(PainToleranceTargetSchema)]),
  scope: EffectScopeSchema.optional(),
  value: z.number(),
  tags: z.array(z.string()).optional(),
})

/**
 * Discriminated union schema for all game effects.
 */
export const GameEffectDataSchema = z.discriminatedUnion("type", [
  InitiativeBonusSchema,
  RecoilReductionSchema,
  DicePoolModSchema,
  AttrModSchema,
  SkillModSchema,
  SkillSpecializationModSchema,
  ExtraInitiativePassesSchema,
  ExtraInitiativeDiceSchema,
  HighPainToleranceSchema,
  LowPainToleranceSchema,
]) satisfies z.ZodType<GameEffectData>
