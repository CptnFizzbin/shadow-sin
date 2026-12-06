import { describe, expect, it } from "vitest"

import { EntityWithLicenseSchema } from "./entityWithLicense.ts"

describe.concurrent("EntityWithLicenseSchema", () => {
  it("accepts a Licence id", () => {
    // Arrange
    const entity = { licenseId: "00000000-0000-4000-8000-000000000001" }

    // Act
    const result = EntityWithLicenseSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("accepts an explicit null for no Licence", () => {
    // Arrange
    const entity = { licenseId: null }

    // Act
    const result = EntityWithLicenseSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a Licence id that isn't a UUID", () => {
    // Arrange
    const entity = { licenseId: "licence-1" }

    // Act
    const result = EntityWithLicenseSchema.safeParse(entity)

    // Assert
    expect(result.success).toBe(false)
  })
})
