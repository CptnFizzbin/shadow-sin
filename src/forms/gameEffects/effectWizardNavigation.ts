import type { EffectScope } from "#data/gameEffects/effectScope.ts"
import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import { getTargetOptions } from "#data/gameEffects/gameEffectUtils.ts"
import { getDefaultScope } from "#rules/gameEffects/effectScopeRules.ts"

/** One screen of the effect-authoring wizard; a Target frame can be drilled into a Pool Id group. */
export type EffectWizardFrame =
  | { step: "type" }
  | { step: "target", groupId?: string }
  | { step: "scope" }

/** The wizard's navigation history; the last frame is the one on screen. */
export type EffectWizardStack = EffectWizardFrame[]

export const initialEffectWizardStack: EffectWizardStack = [{ step: "type" }]

/** Adds `frame` on top of `stack`. */
export const pushWizardFrame = (stack: EffectWizardStack, frame: EffectWizardFrame): EffectWizardStack =>
  [...stack, frame]

/** Removes the top frame; the first frame stays, since backing out of it leaves the wizard. */
export const popWizardFrame = (stack: EffectWizardStack): EffectWizardStack =>
  stack.length > 1 ? stack.slice(0, -1) : stack

/** Whether an effect type has Target(s) to pick; effect types without any skip the Target step. */
export const hasTargetStep = (effectType: string): boolean =>
  effectType === GameEffectType.dicePoolMod || getTargetOptions(effectType) !== null

/** Whether an effect type's Target(s) can hold several values; a specialization is tied to one skill. */
export const allowsMultipleTargets = (effectType: string): boolean =>
  effectType !== GameEffectType.skillSpecializationMod

/**
 * Finds the next screen after `completedStep`, skipping any that has nothing to choose.
 *
 * @param completedStep - the step the Player just finished
 * @param effect - the effect as authored so far
 * @param attachedToItem - whether the effect's source is an Item, the only source with a Scope to pick
 * @returns the frame to show next, or `null` when the effect is complete
 */
export const nextWizardFrame = (
  completedStep: "type" | "target",
  effect: GameEffectData,
  attachedToItem: boolean,
): EffectWizardFrame | null => {
  if (completedStep === "type" && hasTargetStep(effect.type)) return { step: "target" }
  return attachedToItem ? { step: "scope" } : null
}

/**
 * Completes an effect the wizard finished without a Scope step. Only Items have a place in the
 * ownership tree, so any other source can only reach the whole Runner.
 *
 * @param effect - the effect as authored by the wizard
 * @returns the effect with its Scope set to the whole Runner
 */
export const resolveEffectWithoutScopeStep = (effect: GameEffectData): GameEffectData =>
  ({ ...effect, scope: { relativeTo: "runner" } })

/**
 * The Scope an Item-attached effect starts with in the Scope step: the one the resolver applies to
 * an effect without a Scope, or the Item itself where the resolver leaves it to the Item.
 *
 * @param effectType - the effect's `type`
 * @returns the Scope to preselect
 */
export const defaultItemScope = (effectType: string): EffectScope =>
  getDefaultScope(effectType) ?? { relativeTo: "self" }
