import { describe, expect, it } from "vitest"

import { EntityWithWirelessSchema } from "./entityWithWireless.ts"

describe.concurrent("EntityWithWirelessSchema", () => {
  it("accepts a removed antenna", () => {
    // Arrange
    const entity = { wireless: "removed" }

    // Act
    const result = EntityWithWirelessSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects an unknown antenna state", () => {
    // Arrange
    const entity = { wireless: "off" }

    // Act
    const result = EntityWithWirelessSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
