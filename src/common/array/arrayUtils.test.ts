import { describe, expect, it } from "vitest"

import { ArrayUtils, toArray } from "./arrayUtils.ts"

describe.concurrent("shuffle", () => {
  it("returns an array with the same elements", () => {
    const result = ArrayUtils.shuffle([1, 2, 3, 4, 5])
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5])
  })

  it("does not mutate the input array", () => {
    const input = [1, 2, 3]
    ArrayUtils.shuffle(input)
    expect(input).toEqual([1, 2, 3])
  })

  it("returns an empty array for an empty input", () => {
    expect(ArrayUtils.shuffle([])).toEqual([])
  })
})

describe.concurrent("toArray", () => {
  it("wraps a single value", () => {
    // Arrange
    const value = "body"

    // Act
    const result = toArray(value)

    // Assert
    expect(result).toEqual(["body"])
  })

  it("returns an array unchanged", () => {
    // Arrange
    const value = ["body", "agility"]

    // Act
    const result = toArray(value)

    // Assert
    expect(result).toBe(value)
  })

  it("returns an empty array for undefined", () => {
    // Arrange / Act
    const result = toArray<string>(undefined)

    // Assert
    expect(result).toEqual([])
  })
})
