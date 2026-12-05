/**
 * An Entity with a Rating. Take `Partial<EntityWithRating>` where the Rating is optional. A Rating
 * is always a plain number: a type whose Rating admits an unrated case says so with its own flag
 * (see {@link Credential}), never a sentinel value. See GLOSSARY.md's **Rating** entry.
 */
export type EntityWithRating = {
  rating: number
}
