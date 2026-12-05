import { describe, expect, it } from "vitest"
import { z } from "zod"

import type { CollectionOf } from "./collectionOf.ts"
import { collectionOfSchema } from "./collectionOf.ts"

describe.concurrent("collectionOfSchema", () => {
  it("accepts a list of entries its item schema accepts", () => {
    // Arrange
    const schema = collectionOfSchema("favours", z.object({ description: z.string() })) satisfies
      z.ZodType<CollectionOf<"favours", { description: string }>>

    // Act
    const result = schema.safeParse({ favours: [{ description: "Safehouse" }] })

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a list with an entry its item schema rejects", () => {
    // Arrange
    const schema = collectionOfSchema("favours", z.object({ description: z.string() }))

    // Act
    const result = schema.safeParse({ favours: [{ description: 3 }] })

    // Assert
    expect(result.success).toBe(false)
  })

  it("rejects a missing list", () => {
    // Arrange
    const schema = collectionOfSchema("favours", z.object({ description: z.string() }))

    // Act
    const result = schema.safeParse({})

    // Assert
    expect(result.success).toBe(false)
  })
})
