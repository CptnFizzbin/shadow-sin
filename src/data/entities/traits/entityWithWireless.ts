import type { MatrixWireless } from "#data/matrix/matrixNodeData.ts"

/** An Entity with a wireless antenna, such as a Matrix Node. */
export type EntityWithWireless = {
  /** The Entity's wireless antenna. Unset is treated as `true`. */
  wireless?: MatrixWireless
}
