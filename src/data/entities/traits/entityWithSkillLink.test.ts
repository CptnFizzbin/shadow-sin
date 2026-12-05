import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { SkillKey } from "#data/skills/skillKey.ts"

import { EntityWithSkillLinkSchema } from "./entityWithSkillLink.ts"

describe.concurrent("EntityWithSkillLinkSchema", () => {
  it("accepts an Active Skill and the attribute it's rolled with", () => {
    // Arrange
    const entity = { skill: SkillKey.pistols, attribute: AttributeKey.agility }

    // Act
    const result = EntityWithSkillLinkSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects an unknown skill", () => {
    // Arrange
    const entity = { skill: "basketWeaving" }

    // Act
    const result = EntityWithSkillLinkSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
