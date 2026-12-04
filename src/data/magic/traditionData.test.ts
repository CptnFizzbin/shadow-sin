import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"

import type { TraditionData } from "./traditionData.ts"
import { drainAttributeSelectOptions, SpiritType, spiritTypeSelectOptions, TraditionDataSchema } from "./traditionData.ts"

const makeTradition = ({
  drainAttribute = AttributeKey.logic,
  spiritTypes = {},
}: {
  drainAttribute?: AttributeKey
  spiritTypes?: Partial<TraditionData["spiritTypes"]>
} = {}): TraditionData => ({
  name: "Hermetic",
  spiritTypes: {
    combat: SpiritType.fire,
    detection: SpiritType.wind,
    health: SpiritType.man,
    illusion: SpiritType.water,
    manipulation: SpiritType.earth,
    ...spiritTypes,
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
      const tradition = makeTradition({ drainAttribute })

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
      const tradition = makeTradition({ drainAttribute })

      // Act
      const result = TraditionDataSchema.safeParse(tradition)

      // Assert
      expect(result.success).toBe(false)
    },
  )

  it("doesn't offer Watcher for a tradition slot", () => {
    // Arrange
    const watcher = SpiritType.watcher

    // Act
    const offered = spiritTypeSelectOptions.map((option) => option.value)

    // Assert
    expect(offered).not.toContain(watcher)
    expect(offered).toContain(SpiritType.fire)
  })

  it("accepts a tradition of tradition spirits", () => {
    // Arrange
    const tradition = makeTradition()

    // Act
    const result = TraditionDataSchema.safeParse(tradition)

    // Assert
    expect(result.success).toBe(true)
  })

  it("rejects a Watcher in a spirit slot", () => {
    // Arrange
    const tradition = makeTradition({ spiritTypes: { detection: SpiritType.watcher } })

    // Act
    const result = TraditionDataSchema.safeParse(tradition)

    // Assert
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["spiritTypes", "detection"])
  })
})
