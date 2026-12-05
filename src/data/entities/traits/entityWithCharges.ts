import type { UsageTrack } from "#data/entities/usageTrack.ts"

/** An Entity with limited uses that are spent during play and refilled later. */
export type EntityWithCharges = {
  charges?: UsageTrack
}
