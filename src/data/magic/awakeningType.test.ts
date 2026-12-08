import { describe, expect, it } from "vitest"

import { awakenings, AwakeningType, isMagical } from "./awakeningType.ts"
import { isMagician } from "./magicianUtils.ts"

describe.concurrent("Knack awakening", () => {
  it("costs 5 BP", () => {
    // Arrange / Act
    const { cost } = awakenings[AwakeningType.Knack]

    // Assert
    expect(cost).toBe(5)
  })

  it("fixes Magic at 1", () => {
    // Arrange / Act
    const magic = awakenings[AwakeningType.Knack].attributes.magic

    // Assert
    expect(magic).toMatchObject({ min: 1, max: 1 })
  })

  it("is magical and grants access to spells and spirits", () => {
    // Arrange / Act / Assert
    expect(isMagical(AwakeningType.Knack)).toBe(true)
    expect(isMagician(AwakeningType.Knack)).toBe(true)
  })
})
