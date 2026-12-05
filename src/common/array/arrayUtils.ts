/**
 * Normalizes a value that may be a single item or an array of items to an array.
 *
 * @param value - a single item, an array of items, or `undefined`
 * @returns `value` itself when it is an array, a one-element array for a single item, or an empty array for `undefined`
 */
export function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

export const ArrayUtils = {
  /** Fisher-Yates shuffle. Returns a new array; does not mutate `items`. */
  shuffle<T>(items: T[]): T[] {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[result[i], result[j]] = [result[j], result[i]]
    }
    return result
  },
}
