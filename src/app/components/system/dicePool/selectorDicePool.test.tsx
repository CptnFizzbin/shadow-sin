import { ThemeProvider } from "@mui/material/styles"
import { render, within } from "@testing-library/react"
import type { FC, PropsWithChildren, ReactElement } from "react"
import { describe, expect, it } from "vitest"

import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { SkillKey } from "#data/skills/skillKey.ts"
import { CombatPoolSelectors } from "#state/runner/dicePool/combatPools.selector.ts"
import { RunnerStoreProvider } from "#state/runner/runnerStoreProvider.tsx"
import { createRunnerStateStore } from "#state/runnerState.ts"
import { theme } from "#ui/theme/theme.ts"

import { SelectorDicePool } from "./selectorDicePool.tsx"

interface TestProvidersProps extends PropsWithChildren {
  runnerData: RunnerData
}

const TestProviders: FC<TestProvidersProps> = ({ runnerData, children }) => {
  const store = createRunnerStateStore({ mode: "viewer", runner: runnerData })

  return (
    <ThemeProvider theme={theme}>
      <RunnerStoreProvider store={store}>{children}</RunnerStoreProvider>
    </ThemeProvider>
  )
}

function renderWithRunner(
  element: ReactElement,
  updateRunnerData?: (runnerData: RunnerData) => void,
) {
  const runnerData = runnerDataFactory()
  updateRunnerData?.(runnerData)

  const { container } = render(element, {
    wrapper: ({ children }) => (
      <TestProviders runnerData={runnerData}>{children}</TestProviders>
    ),
  })

  return within(container)
}

describe("SelectorDicePool — MeleeDodge", () => {
  it("shows a single defaulting entry when dodge rating is 0", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectMeleeDodgeTest} />)

    // Assert: one "Dodge - Defaulting" group, and DicePool renders each
    // penalty group twice — once as an always-visible chip, once as its own
    // line in the expanded ledger.
    expect(view.getAllByText(/Defaulting/)).toHaveLength(2)
    expect(view.getAllByText("-1")).toHaveLength(2)
  })

  it("shows no defaulting entry when dodge is trained", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectMeleeDodgeTest} />, (sheet) => {
      sheet.skills.activeSkills = [{ name: SkillKey.dodge, rating: 3 }]
    })

    // Assert
    expect(view.queryByText(/Defaulting/)).toBeNull()
  })
})

describe("SelectorDicePool — MeleeFullDodge", () => {
  it("shows a separate defaulting entry for each use of dodge when dodge rating is 0", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectMeleeFullDodgeTest} />)

    // Assert: two separate "Dodge - Defaulting" groups (dodge is included
    // twice), each shown twice (chip + ledger line).
    expect(view.getAllByText(/Defaulting/)).toHaveLength(4)
    expect(view.getAllByText("-1")).toHaveLength(4)
  })

  it("shows no defaulting entry when dodge is trained", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectMeleeFullDodgeTest} />, (sheet) => {
      sheet.skills.activeSkills = [{ name: SkillKey.dodge, rating: 4 }]
    })

    // Assert
    expect(view.queryByText(/Defaulting/)).toBeNull()
  })
})

describe("SelectorDicePool — RangedFullDefense", () => {
  it("shows a single defaulting entry when dodge rating is 0", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectRangedFullDefenseTest} />)

    // Assert: one defaulting group, shown twice (chip + ledger line).
    expect(view.getAllByText(/Defaulting/)).toHaveLength(2)
  })

  it("shows no defaulting entry when dodge is trained", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectRangedFullDefenseTest} />, (sheet) => {
      sheet.skills.activeSkills = [{ name: SkillKey.dodge, rating: 2 }]
    })

    // Assert
    expect(view.queryByText(/Defaulting/)).toBeNull()
  })
})

describe("SelectorDicePool — MeleeFullParry", () => {
  it("shows two defaulting entries when both weapon skill and dodge are untrained", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectMeleeFullParryTest} options={{ skill: SkillKey.blades }} />)

    // Assert: two defaulting groups (weapon skill + dodge), each shown twice
    // (chip + ledger line).
    expect(view.getAllByText(/Defaulting/)).toHaveLength(4)
  })

  it("shows one defaulting entry when only dodge is untrained", () => {
    // Arrange / Act
    const view = renderWithRunner(
      <SelectorDicePool selector={CombatPoolSelectors.selectMeleeFullParryTest} options={{ skill: SkillKey.blades }} />,
      (sheet) => {
        sheet.skills.activeSkills = [{ name: SkillKey.blades, rating: 3 }]
      },
    )

    // Assert: one defaulting group, shown twice (chip + ledger line).
    expect(view.getAllByText(/Defaulting/)).toHaveLength(2)
  })

  it("shows no defaulting entries when both weapon skill and dodge are trained", () => {
    // Arrange / Act
    const view = renderWithRunner(
      <SelectorDicePool selector={CombatPoolSelectors.selectMeleeFullParryTest} options={{ skill: SkillKey.blades }} />,
      (sheet) => {
        sheet.skills.activeSkills = [
          { name: SkillKey.blades, rating: 3 },
          { name: SkillKey.dodge, rating: 2 },
        ]
      },
    )

    // Assert
    expect(view.queryByText(/Defaulting/)).toBeNull()
  })
})

describe("SelectorDicePool — MeleeFullBlock", () => {
  it("shows two defaulting entries when both unarmed combat and dodge are untrained", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectMeleeFullBlockTest} />)

    // Assert: two defaulting groups (unarmed combat + dodge), each shown
    // twice (chip + ledger line).
    expect(view.getAllByText(/Defaulting/)).toHaveLength(4)
  })

  it("shows no defaulting entries when both skills are trained", () => {
    // Arrange / Act
    const view = renderWithRunner(<SelectorDicePool selector={CombatPoolSelectors.selectMeleeFullBlockTest} />, (sheet) => {
      sheet.skills.activeSkills = [
        { name: SkillKey.unarmedCombat, rating: 2 },
        { name: SkillKey.dodge, rating: 2 },
      ]
    })

    // Assert
    expect(view.queryByText(/Defaulting/)).toBeNull()
  })
})
