import type { RunnerData } from "#data/runner/runnerData.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"

/**
 * Terminates every Program Running on a node that no longer exists, and every Running copy of a Program
 * that no longer exists, after the Runner's Items changed.
 *
 * @param previous - the Runner before the action
 * @param next - the Runner after the action
 * @returns a copy of `next` without dangling Running Programs, or `next` itself when its
 * Items are unchanged or nothing dangles
 */
export const pruneDanglingActivePrograms = (previous: RunnerData, next: RunnerData): RunnerData => {
  const matrix = next.gameState.matrix
  if (next._data_.items === previous._data_.items || matrix.activePrograms.length === 0) return next

  const nodeIds = new Set([
    ...matrix.knownNodes.map((node) => node.id),
    ...MatrixNodeFormulas.resolveItemNodes(next._data_.items).map((node) => node.id),
  ])
  const activePrograms = matrix.activePrograms.filter((program) => nodeIds.has(program.nodeId) && program.sourceId in next._data_.items)
  if (activePrograms.length === matrix.activePrograms.length) return next

  return { ...next, gameState: { ...next.gameState, matrix: { ...matrix, activePrograms } } }
}

/**
 * Empties the Runner's Active Commlink slot once the Item in it has been removed.
 *
 * @param previous - the Runner before the action
 * @param next - the Runner after the action
 * @returns a copy of `next` with the slot emptied, or `next` itself when nothing needs emptying
 */
export const pruneDanglingActiveCommlink = (previous: RunnerData, next: RunnerData): RunnerData => {
  const matrix = next.gameState.matrix
  if (next._data_.items === previous._data_.items || matrix.activeCommlinkId === undefined) return next
  if (matrix.activeCommlinkId in next._data_.items) return next

  const { activeCommlinkId: _removed, ...rest } = matrix
  return { ...next, gameState: { ...next.gameState, matrix: rest } }
}
