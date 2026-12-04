import { describe, expect, it } from "vitest"

import { SpiritType } from "#data/magic/spiritData.ts"
import { SpiritRegistry } from "#data/magic/spiritRegistry.ts"

import { spiritBasePowers } from "./spiritManifestation.ts"

describe.concurrent("spiritBasePowers", () => {
  it("returns the registry's base powers for a materializing tradition", () => {
    // Arrange
    const spiritType = SpiritType.fire

    // Act
    const powers = spiritBasePowers(spiritType, false)

    // Assert
    expect(powers).toEqual(SpiritRegistry[spiritType].basePowers)
  })

  it("swaps Materialization for Possession in place for a possession-based tradition", () => {
    // Arrange
    const spiritType = SpiritType.fire
    const registryPowers = SpiritRegistry[spiritType].basePowers
    const materializationIndex = registryPowers.indexOf("Materialization")

    // Act
    const powers = spiritBasePowers(spiritType, true)

    // Assert
    expect(powers).not.toContain("Materialization")
    expect(powers[materializationIndex]).toBe("Possession")
    expect(powers).toHaveLength(registryPowers.length)
  })

  it("leaves the registry unchanged", () => {
    // Arrange
    const spiritType = SpiritType.earth

    // Act
    spiritBasePowers(spiritType, true)

    // Assert
    expect(SpiritRegistry[spiritType].basePowers).toContain("Materialization")
  })
})
