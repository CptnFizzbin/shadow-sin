import { describe, expect, it } from "vitest"

import { EntityWithMatrixSchema } from "./entityWithMatrix.ts"

describe.concurrent("EntityWithMatrixSchema", () => {
  it("accepts a Matrix presence that inherits its parent's node", () => {
    // Arrange
    const entity = { matrix: "inherit" }

    // Act
    const result = EntityWithMatrixSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("accepts a Matrix presence that overrides parts of the node", () => {
    // Arrange
    const entity = { matrix: { name: "Home Node" } }

    // Act
    const result = EntityWithMatrixSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects an unknown Matrix presence keyword", () => {
    // Arrange
    const entity = { matrix: "parent" }

    // Act
    const result = EntityWithMatrixSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
