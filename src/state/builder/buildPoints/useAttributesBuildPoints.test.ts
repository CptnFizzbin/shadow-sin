import { renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { ImplantData } from "#data/items/implantData.ts"
import { ImplantType } from "#data/items/implantData.ts"
import { createItem, createItemMap } from "#data/items/itemData.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import { AwakeningType } from "#data/magic/awakeningType.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { makeRunnerDataWrapper } from "#testUtils/renderUtils.tsx"

import { useAttributesBuildPoints } from "./useAttributesBuildPoints.ts"

const magicianWithImplant = (magic: number) => runnerDataFactory({
  items: createItemMap(createItem<ImplantData>({
    name: "Datajack",
    itemType: ItemType.implant,
    implantType: ImplantType.cyberware,
    state: ItemState.implanted,
    essenceCost: 0.1,
  })),
  afterBuild: (runner) => {
    runner.biology.awakening = AwakeningType.Magician
    runner.attributes[AttributeKey.magic] = magic
  },
})

describe("Attribute BP", () => {
  // Magic is charged on the rating bought; Essence lost to implants doesn't refund BP.
  it.each([
    { magic: 1, expectedBp: 0 },
    { magic: 4, expectedBp: 30 },
    { magic: 6, expectedBp: 65 },
  ])("charges Magic $magic at $expectedBp BP despite an Implanted implant", ({ magic, expectedBp }) => {
    // Arrange
    const runner = magicianWithImplant(magic)

    // Act
    const { result } = renderHook(() => useAttributesBuildPoints().specialBp, {
      wrapper: makeRunnerDataWrapper(runner),
    })

    // Assert
    expect(result.current).toBe(expectedBp)
  })
})
