import type { UUID } from "#common/uuid/uuidUtils.ts"

import type { ActiveProgram } from "./activeProgram.ts"
import type { KnownNode } from "./knownNode.ts"

/**
 * Player-facing Matrix session-management state: the Runner's Active Commlink, Known Nodes, Active Node, and
 * what's Running on any node — see GLOSSARY.md's **Known Node** and **Active Node** glossary entries. Every other Known Node besides the Active Node is informally a "subscription";
 * nothing marks them separately.
 */
export interface MatrixGameState {
  /**
   * Id of the Item in the Runner's Active Commlink slot — see GLOSSARY.md's **Active Commlink**
   * entry. Absent when the slot is empty.
   */
  activeCommlinkId?: UUID
  knownNodes: KnownNode[]
  /** Id of the Known Node the Runner is presently working in. Absent when no Node is active. */
  activeNodeId?: string
  activePrograms: ActiveProgram[]
}
