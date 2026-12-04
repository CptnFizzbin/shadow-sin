import { z } from "zod"

export enum FavourDirection {
  contactOwes = "contactOwes",
  runnerOwes = "runnerOwes",
}

export const FAVOUR_RATING_MIN = 1
export const FAVOUR_RATING_MAX = 6

export interface FavourData {
  description: string
  direction: FavourDirection
  /** How big an ask the favour is, from `FAVOUR_RATING_MIN` to `FAVOUR_RATING_MAX`. */
  rating: number
}

export const FavourDataSchema = z.object({
  description: z.string(),
  direction: z.enum(FavourDirection),
  // Shared data packets and the GM's saved contacts never pass through Runner migrations, so a
  // favour stored before it carried a rating loads as the smallest one instead of failing to parse.
  rating: z.number().int().min(FAVOUR_RATING_MIN).max(FAVOUR_RATING_MAX).default(FAVOUR_RATING_MIN),
}) satisfies z.ZodType<FavourData>
