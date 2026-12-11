import { act, fireEvent, screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { SkillKey } from "#data/skills/skillKey.ts"
import { renderInBuilder } from "#testUtils/renderUtils.tsx"

import { ActiveSkillsList } from "./activeSkillsList.tsx"

describe("ActiveSkillsList", () => {
  it("opening a second skill to edit after saving the first shows the second skill's data, not the first skill's", async () => {
    // Arrange
    renderInBuilder(<ActiveSkillsList />, {
      runner: runnerDataFactory({
        afterBuild: (runner) => {
          runner.skills = {
            ...runner.skills,
            activeSkills: [
              { name: SkillKey.pistols, rating: 3 },
              { name: SkillKey.automatics, rating: 4 },
            ],
          }
        },
      }),
    })

    // Act — open Automatics, save it, then immediately open Pistols before the close
    // transition has a chance to clear the dialog state (simulates rapid user interaction)
    fireEvent.click(screen.getByText(SkillKey.automatics))

    let firstDialog: HTMLElement
    await waitFor(() => {
      firstDialog = screen.getByRole("dialog")
      expect(firstDialog).toBeTruthy()
    })

    // Save Automatics: triggers close but the transition hasn't ended yet
    act(() => {
      fireEvent.click(within(firstDialog!).getByRole("button", { name: /save/i }))
    })

    // Let the asynchronous form submit finish, so the dialog is closed (a second open() while it is
    // still open is rejected) but its exit transition is still running, then open Pistols.
    await act(async () => {})
    fireEvent.click(screen.getByText(SkillKey.pistols))

    // Assert — the newly opened dialog must show Pistols, not the previously-saved Automatics
    await waitFor(() => {
      const dialogs = screen.getAllByRole("dialog")
      const dialog = dialogs[dialogs.length - 1]
      expect(within(dialog).queryByDisplayValue(SkillKey.automatics)).toBeNull()
      expect(within(dialog).getByDisplayValue(SkillKey.pistols)).toBeTruthy()
    })
  })

  it("removing an active skill dispatches removeActiveSkill and updates the store", async () => {
    // Arrange
    const store = renderInBuilder(<ActiveSkillsList />, {
      runner: runnerDataFactory({
        afterBuild: (runner) => {
          runner.skills = {
            ...runner.skills,
            activeSkills: [{ name: SkillKey.pistols, rating: 3 }],
          }
        },
      }),
    })
    expect(screen.getByText(SkillKey.pistols)).toBeTruthy()

    // Act: the remove icon button has no accessible name.
    const removeButton = screen.getAllByRole("button").find((button) => button.textContent === "")
    fireEvent.click(removeButton!)

    // Assert: state updated...
    await waitFor(() => expect(store.getState().runner.skills.activeSkills).toHaveLength(0))
    // ...and the UI re-rendered off that same state — the skill and its "Active Skills" section
    // header are both gone, replaced by the empty state.
    expect(screen.queryByText(SkillKey.pistols)).toBeNull()
    expect(screen.queryByText("Active Skills")).toBeNull()
    expect(screen.getByText("No active skills added")).toBeTruthy()
  })

  it("editing and saving an active skill's specialization dispatches setActiveSkill and updates the store", async () => {
    // Arrange
    const store = renderInBuilder(<ActiveSkillsList />, {
      runner: runnerDataFactory({
        afterBuild: (runner) => {
          runner.skills = {
            ...runner.skills,
            activeSkills: [{ name: SkillKey.pistols, rating: 3 }],
          }
        },
      }),
    })

    // Act: the Skill and Specialization Selects don't wire an accessible name
    // (no `labelId`), so they're only distinguishable by document order —
    // Skill first, Specialization second.
    fireEvent.click(screen.getByText(SkillKey.pistols))
    const dialog = await screen.findByRole("dialog")
    const [, specializationCombobox] = within(dialog).getAllByRole("combobox")
    fireEvent.mouseDown(specializationCombobox)
    fireEvent.click(await screen.findByRole("option", { name: "Revolvers" }))
    fireEvent.click(within(dialog).getByRole("button", { name: /save/i }))

    // Assert: state updated...
    await waitFor(() => expect(store.getState().runner.skills.activeSkills).toEqual([
      expect.objectContaining({ name: SkillKey.pistols, rating: 3, specialization: "Revolvers" }),
    ]))
    // ...and the UI re-rendered off that same state.
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(screen.getByText("Revolvers")).toBeTruthy()
  })
})
