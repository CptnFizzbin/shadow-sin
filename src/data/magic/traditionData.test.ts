import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"

import { drainAttributeSelectOptions, SpiritType, TraditionDataSchema } from "./traditionData.ts"

const makeTradition = (drainAttribute: AttributeKey) => ({
  name: "Hermetic",
  spiritTypes: {
    combat: SpiritType.fire,
    detection: SpiritType.wind,
    health: SpiritType.man,
    illusion: SpiritType.water,
    manipulation: SpiritType.earth,
  },
  drainAttribute,
})

describe.concurrent("traditionData", () => {
  it("offers only Charisma, Intuition and Logic as drain attributes", () => {
    // Arrange
    const expected = [AttributeKey.charisma, AttributeKey.intuition, AttributeKey.logic]

    // Act
    const offered = drainAttributeSelectOptions.map((option) => option.value)

    // Assert
    expect(offered).toEqual(expected)
  })

  it.each([AttributeKey.charisma, AttributeKey.intuition, AttributeKey.logic])(
    "accepts %s as a drain attribute",
    (drainAttribute) => {
      // Arrange
      const tradition = makeTradition(drainAttribute)

      // Act
      const result = TraditionDataSchema.safeParse(tradition)

      // Assert
      expect(result.success).toBe(true)
    },
  )

  it.each([AttributeKey.willpower, AttributeKey.body, AttributeKey.magic])(
    "rejects %s as a drain attribute",
    (drainAttribute) => {
      // Arrange
      const tradition = makeTradition(drainAttribute)

      // Act
      const result = TraditionDataSchema.safeParse(tradition)

      // Assert
      expect(result.success).toBe(false)
    },
  )
})
