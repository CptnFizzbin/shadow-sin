import * as uuid from "uuid"
import { describe, expect, it } from "vitest"

import type { SkillKey } from "#data/skills/skillKey.ts"
import { skillList } from "#data/skills/skillList.ts"

import type { PoolIdNode } from "./poolId.ts"
import {
  activeSkillPoolId,
  allPoolId,
  buildPoolIdTree,
  knowledgeSkillPoolId,
  languageSkillPoolId,
  PoolIdBranch,
  poolIdLeaves,

} from "./poolId.ts"

const noSkills = { knowledgeSkills: [], languageSkills: [] }

const findNode = (nodes: PoolIdNode[], id: string): PoolIdNode | undefined => {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = node.children && findNode(node.children, id)
    if (found) return found
  }
  return undefined
}

describe.concurrent("buildPoolIdTree", () => {
  it("has the skill and combat branches", () => {
    // Arrange / Act
    const tree = buildPoolIdTree(noSkills)

    // Assert
    expect(tree.map((node) => node.id)).toEqual(["skill", "combat"])
    expect(findNode(tree, "skill")?.children?.map((node) => node.id)).toEqual([
      PoolIdBranch.activeSkill,
      PoolIdBranch.knowledgeSkill,
      PoolIdBranch.languageSkill,
    ])
    expect(findNode(tree, PoolIdBranch.attack)).toEqual({ id: "combat.attack" })
  })

  it("generates one active skill leaf per skill in the canonical list, plus a wildcard", () => {
    // Arrange / Act
    const branch = findNode(buildPoolIdTree(noSkills), PoolIdBranch.activeSkill)
    const leafIds = branch?.children?.map((node) => node.id)

    // Assert
    expect(leafIds).toEqual([
      ...Object.keys(skillList).map((key) => activeSkillPoolId(key as SkillKey)),
      allPoolId(PoolIdBranch.activeSkill),
    ])
    expect(leafIds).toContain("skill.active._all_")
  })

  it("generates knowledge skill leaves keyed by id, not name, plus a wildcard", () => {
    // Arrange
    const skill = { id: uuid.v7(), name: "Seattle Gangs", rating: 3 }

    // Act
    const branch = findNode(buildPoolIdTree({ ...noSkills, knowledgeSkills: [skill] }), PoolIdBranch.knowledgeSkill)

    // Assert
    expect(branch?.children?.map((node) => node.id)).toEqual([knowledgeSkillPoolId(skill.id), "skill.knowledge._all_"])
    expect(JSON.stringify(branch)).not.toContain(skill.name)
  })

  it("generates language skill leaves keyed by id, plus a wildcard", () => {
    // Arrange
    const skill = { id: uuid.v7(), name: "Sperethiel", isNative: false, rating: 2 }

    // Act
    const branch = findNode(buildPoolIdTree({ ...noSkills, languageSkills: [skill] }), PoolIdBranch.languageSkill)

    // Assert
    expect(branch?.children?.map((node) => node.id)).toEqual([languageSkillPoolId(skill.id), "skill.language._all_"])
  })

  it("leaves Knowledge and Language branches with only their wildcard when the Runner has none", () => {
    // Arrange / Act
    const leaves = poolIdLeaves(buildPoolIdTree(noSkills))

    // Assert
    expect(leaves).toContain("skill.knowledge._all_")
    expect(leaves).toContain("skill.language._all_")
    expect(leaves).toContain("combat.attack")
  })
})
