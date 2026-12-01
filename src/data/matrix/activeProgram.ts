/**
 * A Program or Agent **Running** on a Matrix node — see GLOSSARY.md's **Running** glossary
 * entry. `(sourceId, nodeId)` is a unique pair within `MatrixGameState.activePrograms`:
 * the same source can run on several different Nodes at once, but not twice on the same Node.
 */
export interface ActiveProgram {
  /** Id of the owned Program (or, later, Agent) `Item` this is a running copy of. */
  sourceId: string
  /** Id of the node hosting this running copy: a Known Node's id, or the derived id of a node an Item presents. */
  nodeId: string
}
