import { render, screen } from "@testing-library/react"
import type { FC, PropsWithChildren } from "react"
import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { TraditionData } from "#data/magic/traditionData.ts"
import { SpiritType } from "#data/magic/traditionData.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { RunnerStoreProvider } from "#state/runner/runnerStoreProvider.tsx"
import { createRunnerStateStore } from "#state/runnerState.ts"

import { TraditionDisplay } from "./traditionDisplay.tsx"

const possessionTradition: TraditionData = {
  name: "Voodoo",
  spiritTypes: {
    combat: SpiritType.guardian,
    detection: SpiritType.guidance,
    health: SpiritType.man,
    illusion: SpiritType.task,
    manipulation: SpiritType.beast,
  },
  drainAttribute: AttributeKey.charisma,
  possessionBased: true,
}

function renderDisplay(showSpiritInfo: boolean) {
  const runnerData = runnerDataFactory({ afterBuild: (data) => {
    data.tradition = possessionTradition
  } })
  const store = createRunnerStateStore({ mode: "viewer", runner: runnerData })
  const Wrapper: FC<PropsWithChildren> = ({ children }) => (
    <RunnerStoreProvider store={store}>{children}</RunnerStoreProvider>
  )

  render(<TraditionDisplay showSpiritInfo={showSpiritInfo} />, { wrapper: Wrapper })
}

describe("TraditionDisplay", () => {
  it("shows the tradition's spirit information when asked to", () => {
    // Arrange / Act
    renderDisplay(true)

    // Assert
    expect(screen.getByText("Voodoo")).toBeDefined()
    expect(screen.getByText("Possession")).toBeDefined()
    expect(screen.getByText("Spirit Associations")).toBeDefined()
  })

  it("hides the tradition's spirit information otherwise", () => {
    // Arrange / Act
    renderDisplay(false)

    // Assert
    expect(screen.getByText("Voodoo")).toBeDefined()
    expect(screen.queryByText("Possession")).toBeNull()
    expect(screen.queryByText("Spirit Associations")).toBeNull()
  })
})
