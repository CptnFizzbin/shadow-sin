import { describe, expect, it } from "vitest"
import { z } from "zod"

import type { TypedAs } from "./typedAs.ts"
import { typedAsSchema } from "./typedAs.ts"

describe.concurrent("typedAsSchema", () => {
  it("accepts a value its value schema accepts", () => {
    // Arrange
    const schema = typedAsSchema("nodeType", z.enum(["host", "device"])) satisfies
      z.ZodType<TypedAs<"nodeType", "host" | "device">>

    // Act
    const result = schema.safeParse({ nodeType: "host" })

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a value its value schema rejects", () => {
    // Arrange
    const schema = typedAsSchema("nodeType", z.enum(["host", "device"]))

    // Act
    const result = schema.safeParse({ nodeType: "satellite" })

    // Assert
    expect(result.success).toBe(false)
  })

  it("rejects a missing field", () => {
    // Arrange
    const schema = typedAsSchema("nodeType", z.enum(["host", "device"]))

    // Act
    const result = schema.safeParse({ type: "host" })

    // Assert
    expect(result.success).toBe(false)
  })
})
