import { describe, expect, it } from "vitest"

import { EntityWithSkillsSchema } from "./entityWithSkills.ts"

describe.concurrent("EntityWithSkillsSchema", () => {
  it("accepts empty skill lists", () => {
    // Arrange
    const entity = { skills: { activeSkills: [], skillGroups: [], knowledgeSkills: [], languageSkills: [] } }

    // Act
    const result = EntityWithSkillsSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a missing skill list", () => {
    // Arrange
    const entity = { skills: { activeSkills: [], skillGroups: [], knowledgeSkills: [] } }

    // Act
    const result = EntityWithSkillsSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
