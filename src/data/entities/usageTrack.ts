import { z } from "zod"

/**
 * A track of limited uses, spent during play and refilled later: an Item's charges (e.g. a vehicle's
 * nitrous boosts, doses in a vial of acid) or the services a Spirit or Sprite owes.
 */
export type UsageTrack = {
  /** How many uses the track holds when full. */
  max: number
  /** How many of those uses have been spent, from 0 up to `max`. */
  used: number
  /** What one use is called on screen (e.g. "Boosts"). */
  label?: string
}

export const UsageTrackSchema = z.object({
  max: z.number().int().min(0),
  used: z.number().int().min(0),
  label: z.string().optional(),
}) satisfies z.ZodType<UsageTrack>
