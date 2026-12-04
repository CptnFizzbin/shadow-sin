import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { SpiritType } from "#data/magic/spiritData.ts"
import type { TraditionData } from "#data/magic/traditionData.ts"

import { conjurableSpiritTypes } from "./conjurableSpiritTypes.ts"

const hermetic: TraditionData = {
  name: "Hermetic",
  spiritTypes: {
    combat: SpiritType.fire,
    detection: SpiritType.wind,
    health: SpiritType.man,
    illusion: SpiritType.water,
    manipulation: SpiritType.earth,
  },
  drainAttribute: AttributeKey.logic,
}

describe.concurrent("conjurableSpiritTypes", () => {
  it("offers every spirit type when there's no tradition", () => {
    // Arrange
    const tradition = null

    // Act
    const spiritTypes = conjurableSpiritTypes(tradition)

    // Assert
    expect(spiritTypes).toEqual(Object.values(SpiritType))
  })

  it("offers the tradition's spirit types plus Watchers", () => {
    // Arrange
    const tradition = hermetic

    // Act
    const spiritTypes = conjurableSpiritTypes(tradition)

    // Assert
    expect(spiritTypes).toEqual([
      SpiritType.fire,
      SpiritType.wind,
      SpiritType.man,
      SpiritType.water,
      SpiritType.earth,
      SpiritType.watcher,
    ])
  })

  it("lists a spirit type once when the tradition repeats it", () => {
    // Arrange
    const tradition: TraditionData = {
      ...hermetic,
      spiritTypes: { ...hermetic.spiritTypes, illusion: SpiritType.fire },
    }

    // Act
    const spiritTypes = conjurableSpiritTypes(tradition)

    // Assert
    expect(spiritTypes.filter((spiritType) => spiritType === SpiritType.fire)).toHaveLength(1)
  })
})
