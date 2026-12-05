import { z } from "zod"

/**
 * An Entity with a Rating. Take `Partial<EntityWithRating>` where the Rating is optional. A Rating
 * is always a plain number: a type whose Rating admits an unrated case says so with its own flag
 * (see `Credential`), never a sentinel value. See GLOSSARY.md's **Rating** entry.
 */
export type EntityWithRating = {
  rating: number
}

/** Validates {@link EntityWithRating}; use `.partial()` for a type whose Rating is optional. */
export const EntityWithRatingSchema = z.object({
  rating: z.number(),
}) satisfies z.ZodType<EntityWithRating>
