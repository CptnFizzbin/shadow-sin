import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { KnowledgeSkillData } from "#data/skills/knowledgeSkillData.ts"
import type { LanguageSkillData } from "#data/skills/languageSkillData.ts"
import type { SkillKey } from "#data/skills/skillKey.ts"
import { skillList } from "#data/skills/skillList.ts"

/** Leaf of a Pool Id branch that targets every leaf of that branch at once. */
const POOL_ID_ALL = "_all_"

/** The Pool Id path of each branch of the tree. */
export const PoolIdBranch = {
  activeSkill: "skill.active",
  knowledgeSkill: "skill.knowledge",
  languageSkill: "skill.language",
  attack: "combat.attack",
} as const

/** A category (with `children`) or a leaf (without) in the Pool Id tree. `id` is the full dotted path. */
export interface PoolIdNode {
  id: string
  children?: PoolIdNode[]
}

/** The Pool Id for an Active Skill's test. */
export const activeSkillPoolId = (skillKey: SkillKey): string => `${PoolIdBranch.activeSkill}.${skillKey}`

/** The Pool Id for one Knowledge Skill's test, stable across renames. */
export const knowledgeSkillPoolId = (skillId: UUID): string => `${PoolIdBranch.knowledgeSkill}.${skillId}`

/** The Pool Id for one Language Skill's test, stable across renames. */
export const languageSkillPoolId = (skillId: UUID): string => `${PoolIdBranch.languageSkill}.${skillId}`

/** The wildcard Pool Id that targets every test under `branchId`. */
export const allPoolId = (branchId: string): string => `${branchId}.${POOL_ID_ALL}`

const branchNode = (branchId: string, leafIds: string[]): PoolIdNode => ({
  id: branchId,
  children: [...leafIds, allPoolId(branchId)].map((id) => ({ id })),
})

/**
 * The Pool Id tree for a Runner: the fixed branch shape, with Active Skill leaves from the
 * canonical skill list and Knowledge and Language leaves from the Runner's own entries. Every
 * generated branch also has a wildcard leaf (see `allPoolId`).
 *
 * @param runnerSkills - the Runner's free-text skills, which become leaves keyed by their `id`
 * @returns the root nodes of the tree
 */
export const buildPoolIdTree = (runnerSkills: {
  knowledgeSkills: KnowledgeSkillData[]
  languageSkills: LanguageSkillData[]
}): PoolIdNode[] => [
  {
    id: "skill",
    children: [
      branchNode(PoolIdBranch.activeSkill, (Object.keys(skillList) as SkillKey[]).map(activeSkillPoolId)),
      branchNode(PoolIdBranch.knowledgeSkill, runnerSkills.knowledgeSkills.map((skill) => knowledgeSkillPoolId(skill.id))),
      branchNode(PoolIdBranch.languageSkill, runnerSkills.languageSkills.map((skill) => languageSkillPoolId(skill.id))),
    ],
  },
  { id: "combat", children: [{ id: PoolIdBranch.attack }] },
]

/** Every leaf Pool Id in `tree`, depth-first. */
export const poolIdLeaves = (tree: PoolIdNode[]): string[] =>
  tree.flatMap((node) => node.children ? poolIdLeaves(node.children) : [node.id])
