import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { SpiritType } from "#data/magic/spiritData.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"

import { TraditionSelectors } from "./tradition.selector.ts"

const stateFor = (runner: RunnerData) => ({ runner })

describe("TraditionSelectors.select", () => {
  it("returns the runner's tradition", () => {
    // Arrange
    const runner = runnerDataFactory({ afterBuild: (s) => {
      s.tradition = {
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
    } })

    // Act / Assert
    expect(TraditionSelectors.select(stateFor(runner))).toBe(runner.tradition)
  })
})
