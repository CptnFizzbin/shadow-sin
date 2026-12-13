import { describe, expect, it } from "vitest"

import { allPoolId, buildPoolIdTree, PoolIdBranch } from "#rules/gameEffects/poolId.ts"

import { poolIdNodeLabel } from "./poolIdLabels.ts"

describe.concurrent("poolIdNodeLabel", () => {
  it("labels groups in the plural, independent of the id's singular spelling", () => {
    // Arrange
    const tree = buildPoolIdTree({ knowledgeSkills: [], languageSkills: [] })
    const skillGroup = tree[0]
    const activeGroup = skillGroup.children?.[0]

    // Act / Assert
    expect(poolIdNodeLabel(skillGroup, {})).toBe("Skills")
    expect(activeGroup && poolIdNodeLabel(activeGroup, {})).toBe("Active Skills")
  })

  it("labels a leaf by the skill's name and the wildcard leaf as All", () => {
    // Act / Assert
    expect(poolIdNodeLabel({ id: `${PoolIdBranch.activeSkill}.Pistols` }, {})).toBe("Pistols")
    expect(poolIdNodeLabel({ id: allPoolId(PoolIdBranch.activeSkill) }, {})).toBe("All")
  })

  it("labels a Knowledge Skill leaf by its name rather than its id", () => {
    // Act
    const label = poolIdNodeLabel({ id: `${PoolIdBranch.knowledgeSkill}.abc` }, { abc: "Seattle Gangs" })

    // Assert
    expect(label).toBe("Seattle Gangs")
  })
})
