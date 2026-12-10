import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { ActiveProgram } from "#data/matrix/activeProgram.ts"
import type { MatrixNodeData } from "#data/matrix/matrixNodeData.ts"

import { MatrixNodeFormulas } from "./matrixNodeFormulas.ts"

/** An Agent's Response and Signal, which it takes from the node it's Running on. */
export interface AgentHostedAttributes {
  response: number
  signal: number
}

/**
 * The node an Agent is Running on. When it's Running on several nodes, the one it was started on
 * most recently counts, the way an Agent moved to a new node takes its stats from there.
 *
 * @param agentId - the Agent's Item id
 * @param activePrograms - everything Running on any node, oldest first
 * @param nodes - every node a Program can run on
 * @returns the hosting node, or `undefined` when the Agent isn't Running on any node in `nodes`
 */
const findHostNode = (
  agentId: string,
  activePrograms: readonly ActiveProgram[],
  nodes: readonly MatrixNodeData[],
): MatrixNodeData | undefined => {
  for (const activeProgram of activePrograms.toReversed()) {
    if (activeProgram.sourceId !== agentId) continue
    const hostNode = nodes.find((node) => node.id === activeProgram.nodeId)
    if (hostNode) return hostNode
  }
  return undefined
}

export const AgentFormulas = {
  findHostNode,

  /**
   * An Agent's Response and Signal: its host node's Response, slowed by everything Running there,
   * and its host node's Signal. Both are 0 when the Agent isn't Running anywhere, as for any
   * attribute that doesn't apply.
   *
   * @param hostNode - the node the Agent is Running on, from {@link findHostNode}
   * @param activePrograms - everything Running on any node, to count the host's load
   * @returns the Agent's Response and Signal
   */
  getHostedAttributes: (
    hostNode: MatrixNodeData | undefined,
    activePrograms: readonly ActiveProgram[],
  ): AgentHostedAttributes => {
    if (hostNode === undefined) return { response: 0, signal: 0 }

    const runningProgramCount = activePrograms.filter((activeProgram) => activeProgram.nodeId === hostNode.id).length
    return {
      response: MatrixNodeFormulas.getEffectiveResponse(hostNode, runningProgramCount),
      signal: MatrixNodeFormulas.getAttribute(hostNode, AttributeKey.signal),
    }
  },
}
