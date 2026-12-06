import { z } from "zod"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { SkillKey } from "#data/skills/skillKey.ts"

/** An Entity used with an Active Skill, and optionally the attribute that skill is rolled with. */
export type EntityWithSkillLink = {
  skill: SkillKey
  attribute?: AttributeKey
}

export const EntityWithSkillLinkSchema = z.object({
  skill: z.enum(SkillKey),
  attribute: z.enum(AttributeKey).optional(),
}) satisfies z.ZodType<EntityWithSkillLink>
