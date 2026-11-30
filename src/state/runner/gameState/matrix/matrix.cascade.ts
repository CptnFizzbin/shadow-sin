import type { RunnerData } from "#data/runner/runnerData.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"

/**
 * Drops every Active Program whose node no longer exists after `next`'s Items changed: the Item
 * presenting it was removed, sold, attached to another Item it now inherits from, or switched its
 * Matrix presence off.
 *
 * @param previous - the Runner before the action
 * @param next - the Runner after the domain reducers ran
 * @returns `next`, with dangling Active Programs removed, or `next` itself when nothing dangles
 */
export const pruneDanglingActivePrograms = (previous: RunnerData, next: RunnerData): RunnerData => {
  const matrix = next.gameState.matrix
  if (next._data_.items === previous._data_.items || matrix.activePrograms.length === 0) return next

  const nodeIds = new Set([
    ...matrix.knownNodes.map((node) => node.id),
    ...MatrixNodeFormulas.resolveItemNodes(next._data_.items).map((node) => node.id),
  ])
  const activePrograms = matrix.activePrograms.filter((program) => nodeIds.has(program.nodeId))
  if (activePrograms.length === matrix.activePrograms.length) return next

  return { ...next, gameState: { ...next.gameState, matrix: { ...matrix, activePrograms } } }
}
