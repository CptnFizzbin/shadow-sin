import type { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { SkillKey } from "#data/skills/skillKey.ts"

/** An Entity used with an Active Skill, and optionally the attribute that skill is rolled with. */
export type EntityWithSkillLink = {
  skill: SkillKey
  attribute?: AttributeKey
}
