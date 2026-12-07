import { render, screen } from "@testing-library/react"
import type { FC, PropsWithChildren } from "react"
import { describe, expect, it } from "vitest"

import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { RunnerStoreProvider } from "#state/runner/runnerStoreProvider.tsx"
import { createRunnerStateStore } from "#state/runnerState.ts"

import { FinancesBuilderSection } from "./financesBuilderSection.tsx"

function renderSection(nuyen: number) {
  const runnerData = runnerDataFactory({ afterBuild: (data) => {
    data.nuyen.current = nuyen
  } })
  const store = createRunnerStateStore({ mode: "viewer", runner: runnerData })

  const Wrapper: FC<PropsWithChildren> = ({ children }) => (
    <RunnerStoreProvider store={store}>{children}</RunnerStoreProvider>
  )

  render(<FinancesBuilderSection />, { wrapper: Wrapper })

  return store
}

describe("FinancesBuilderSection", () => {
  it("renders the Finances section header and the runner's nuyen from the store", () => {
    // Arrange / Act
    renderSection(1500)

    // Assert
    expect(screen.getByRole("heading", { name: "Finances" })).toBeDefined()
    expect(screen.getByRole("button", { name: /nuyen/i }).textContent).toContain("1,500¥")
  })
})
