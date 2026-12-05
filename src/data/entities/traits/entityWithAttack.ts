import { z } from "zod"

/** An Entity that deals damage when it attacks, such as a Weapon. */
export type EntityWithAttack = {
  dmg: string
  dmgType?: "physical" | "stun" | "custom"
  ap?: number
}

export const EntityWithAttackSchema = z.object({
  dmg: z.string(),
  dmgType: z.enum(["physical", "stun", "custom"]).optional(),
  ap: z.number().optional(),
}) satisfies z.ZodType<EntityWithAttack>
