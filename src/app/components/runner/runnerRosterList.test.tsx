import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { loadFixtureRunners } from "#data/fixtures/fixtureRunners.ts"

import { RunnerRosterList } from "./runnerRosterList.tsx"

const invalidate = vi.fn()
const ensureRunners = vi.fn()

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  useRouter: () => ({ invalidate }),
}))

vi.mock("#state/persistence/useRunnerManager.ts", () => ({
  useRunnerManager: () => ({ ensureRunners }),
}))

describe("RunnerRosterList", () => {
  it("offers to load the demo Runners when the roster is empty", async () => {
    // Arrange
    render(<RunnerRosterList runners={{}} />)

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Load Demo Runners" }))

    // Assert
    await waitFor(() => expect(invalidate).toHaveBeenCalled())
    expect(ensureRunners).toHaveBeenCalledOnce()
    expect(ensureRunners.mock.calls[0][0]).toHaveLength(loadFixtureRunners().length)
  })

  it("does not offer the demo Runners once a Runner exists", () => {
    // Arrange
    const [runner] = loadFixtureRunners()

    // Act
    render(<RunnerRosterList runners={{ [runner.id]: runner }} />)

    // Assert
    expect(screen.queryByRole("button", { name: "Load Demo Runners" })).toBeNull()
  })
})
