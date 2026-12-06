import { describe, expect, it } from "vitest"

import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"

import { AdeptPowersSelectors } from "./adeptPowers.selector.ts"

const stateFor = (runner: RunnerData) => ({ runner })

describe("AdeptPowersSelectors.selectAll", () => {
  it("returns the runner's powers", () => {
    // Arrange
    const runner = runnerDataFactory()

    // Act / Assert
    expect(AdeptPowersSelectors.selectAll(stateFor(runner))).toBe(runner.adeptPowers)
  })
})
