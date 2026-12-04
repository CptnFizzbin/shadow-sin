import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"

import { SpiritType } from "./spiritData.ts"
import type { TraditionData } from "./traditionData.ts"
import { spiritTypeSelectOptions, TraditionDataSchema } from "./traditionData.ts"

const makeTradition = (spiritTypes: Partial<TraditionData["spiritTypes"]> = {}): TraditionData => ({
  name: "Hermetic",
  spiritTypes: {
    combat: SpiritType.fire,
    detection: SpiritType.wind,
    health: SpiritType.man,
    illusion: SpiritType.water,
    manipulation: SpiritType.earth,
    ...spiritTypes,
  },
  drainAttribute: AttributeKey.logic,
})

describe.concurrent("spiritTypeSelectOptions", () => {
  it("doesn't offer Watcher for a tradition slot", () => {
    // Arrange
    const watcher = SpiritType.watcher

    // Act
    const values = spiritTypeSelectOptions.map((option) => option.value)

    // Assert
    expect(values).not.toContain(watcher)
    expect(values).toContain(SpiritType.fire)
  })
})

describe.concurrent("TraditionDataSchema", () => {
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
    const tradition = makeTradition({ detection: SpiritType.watcher })

    // Act
    const result = TraditionDataSchema.safeParse(tradition)

    // Assert
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["spiritTypes", "detection"])
  })
})
