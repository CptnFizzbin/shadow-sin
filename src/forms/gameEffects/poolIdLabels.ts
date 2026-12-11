import type { PoolIdNode } from "#rules/gameEffects/poolId.ts"
import { PoolIdBranch } from "#rules/gameEffects/poolId.ts"

const groupLabels: Record<string, string> = {
  skill: "Skills",
  [PoolIdBranch.activeSkill]: "Active Skills",
  [PoolIdBranch.knowledgeSkill]: "Knowledge Skills",
  [PoolIdBranch.languageSkill]: "Language Skills",
  combat: "Combat",
}

const leafLabels: Record<string, string> = {
  [PoolIdBranch.attack]: "Attack",
}

/**
 * The human-readable label of a Pool Id tree node: plural for a group ("Active Skills"), the
 * skill's own name for a leaf, independent of how the id itself is spelled.
 *
 * @param node - the tree node to label
 * @param skillNames - the Runner's Knowledge and Language skill names, keyed by their ids
 * @returns the label to show for the node
 */
export const poolIdNodeLabel = (node: PoolIdNode, skillNames: Record<string, string>): string => {
  if (node.children) return groupLabels[node.id] ?? node.id
  const segment = node.id.slice(node.id.lastIndexOf(".") + 1)
  if (segment === "_all_") return "All"
  return leafLabels[node.id] ?? skillNames[segment] ?? segment
}
