import { GameEffectTypeOptions } from "./gameEffectTypeOptions.ts"

/**
 * Retrieve the target options associated with a game effect type.
 *
 * @param effectType - The effect type key to look up (e.g., a value from `GameEffectType`)
 * @returns The `targets` array for the matching effect type, or `null` if no matching option or no targets exist
 */
export function getTargetOptions(effectType: string): { label: string, value: string }[] | null {
  const opt = GameEffectTypeOptions.find((o) => o.value === effectType)
  if (!opt?.targets) return null
  return opt.targets
}
