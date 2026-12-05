import type { SourceData } from "#data/source/sourceData.ts"

/** An Entity that cites the rulebook it comes from. */
export type EntityWithSource = {
  source?: SourceData
}
