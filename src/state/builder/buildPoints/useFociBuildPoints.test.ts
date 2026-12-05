import { renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { FocusData } from "#data/items/magicalData.ts"
import { MagicalType } from "#data/items/magicalData.ts"
import { FocusType } from "#data/magic/focusData.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { makeRunnerDataWrapper } from "#testUtils/renderUtils.tsx"

import { useFociBuildPoints } from "./useFociBuildPoints.ts"

const makeFocus = (overrides: Partial<FocusData> = {}): FocusData => ({
  kind: EntityKind.item,
  id: crypto.randomUUID() as UUID,
  name: "Power Focus",
  itemType: ItemType.magical,
  magicalType: MagicalType.focus,
  focusType: FocusType.Power,
  rating: 2,
  items: { parentId: null, childIds: [] },
  ...overrides,
})

const renderFociBuildPoints = (foci: FocusData[]) => {
  const runner = runnerDataFactory({ items: Object.fromEntries(foci.map((focus) => [focus.id, focus])) })
  return renderHook(() => useFociBuildPoints(), { wrapper: makeRunnerDataWrapper(runner) })
}

describe("useFociBuildPoints", () => {
  it("is hidden while the Runner owns no Focus", () => {
    // Arrange / Act
    const { result } = renderFociBuildPoints([])

    // Assert
    expect(result.current.enabled).toBe(false)
  })

  it("charges the Force of each Bonded Focus", () => {
    // Arrange
    const foci = [
      makeFocus({ rating: 3, bonded: true }),
      makeFocus({ rating: 4 }),
    ]

    // Act
    const { result } = renderFociBuildPoints(foci)

    // Assert
    expect(result.current).toMatchObject({ label: "Foci", spent: 3, enabled: true })
  })
})
