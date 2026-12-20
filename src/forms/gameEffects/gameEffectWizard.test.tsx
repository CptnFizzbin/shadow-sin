import { DialogCtrl } from "@cptn-fizzbin/dialog-ctrl"
import { fireEvent, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { renderWithProviders } from "#testUtils/renderUtils.tsx"

import { GameEffectWizardDialog } from "./gameEffectWizard.tsx"

function renderWizard(attachedToItem: boolean) {
  const ctrl = new DialogCtrl<GameEffectData>()
  ctrl.open()
  const onComplete = vi.fn<(effect: GameEffectData) => void>()
  const onCancel = vi.fn()
  void ctrl.result().then((effect) => (effect ? onComplete(effect) : onCancel()))
  renderWithProviders(
    <GameEffectWizardDialog ctrl={ctrl} initialEffect={null} attachedToItem={attachedToItem} />,
    { runner: runnerDataFactory() },
  )
  return { onComplete, onCancel }
}

const click = (name: RegExp | string) => fireEvent.click(screen.getByRole("button", { name }))

describe("GameEffectWizard", () => {
  it("walks Type → Target → Scope for an Item-attached effect and completes with the full Scope", async () => {
    // Arrange
    const { onComplete } = renderWizard(true)

    // Act
    click(/^attribute modifier$/i)
    click(/bod/i)
    click(/^next$/i)
    click(/everything in the parent/i)
    click(/^done$/i)

    // Assert
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith({
      type: GameEffectType.attrMod,
      target: "body",
      value: 0,
      scope: { relativeTo: "parent", relation: "descendants" },
    }))
  })

  it("defaults a new Item attribute modifier to the whole Runner rather than the Item itself", async () => {
    // Arrange
    const { onComplete } = renderWizard(true)

    // Act
    click(/^attribute modifier$/i)
    click(/bod/i)
    click(/^next$/i)
    click(/^done$/i)

    // Assert
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith({
      type: GameEffectType.attrMod,
      target: "body",
      value: 0,
      scope: { relativeTo: "runner" },
    }))
  })

  it("defaults a new Item Dice Pool Modifier to the Item itself", async () => {
    // Arrange
    const { onComplete } = renderWizard(true)

    // Act
    click(/^dice pool modifier$/i)
    click(/^skills$/i)
    click(/^active skills$/i)
    fireEvent.click(screen.getByLabelText("Pistols"))
    click(/^next$/i)
    click(/^done$/i)

    // Assert
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith({
      type: GameEffectType.dicePoolMod,
      target: "skill.active.Pistols",
      value: 0,
      scope: { relativeTo: "self" },
    }))
  })

  it("auto-resolves a non-Item effect to the Runner and skips the Scope step", async () => {
    // Arrange
    const { onComplete } = renderWizard(false)

    // Act
    click(/^attribute modifier$/i)
    click(/bod/i)
    click(/^done$/i)

    // Assert
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith({
      type: GameEffectType.attrMod,
      target: "body",
      value: 0,
      scope: { relativeTo: "runner" },
    }))
  })

  it("shows a single visible step for a targetless effect from a non-Item source", async () => {
    // Arrange
    const { onComplete } = renderWizard(false)

    // Act
    click(/^recoil reduction$/i)

    // Assert
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith({ type: GameEffectType.recoilReduction, value: 0, scope: { relativeTo: "runner" } }))
  })

  it("drills through the Pool Id tree with plural labels, multi-selects, and backs out level by level", async () => {
    // Arrange
    const { onComplete, onCancel } = renderWizard(false)

    // Act
    click(/^dice pool modifier$/i)
    click(/^skills$/i)
    click(/^active skills$/i)
    fireEvent.click(screen.getByLabelText("Pistols"))
    fireEvent.click(screen.getByLabelText("Longarms"))
    click(/^back$/i)
    const backAtSkillGroup = screen.getByText("Skills", { selector: "div, h2, span" })
    click(/^back$/i)
    click(/^back$/i)
    click(/^back$/i)

    // Assert
    expect(backAtSkillGroup).toBeTruthy()
    expect(onComplete).not.toHaveBeenCalled()
    await waitFor(() => expect(onCancel).toHaveBeenCalledOnce())
  })

  it("completes a Dice Pool Modifier carrying several Pool Ids", async () => {
    // Arrange
    const { onComplete } = renderWizard(false)

    // Act
    click(/^dice pool modifier$/i)
    click(/^skills$/i)
    click(/^active skills$/i)
    fireEvent.click(screen.getByLabelText("Pistols"))
    fireEvent.click(screen.getByLabelText("Longarms"))
    click(/^done$/i)

    // Assert
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith({
      type: GameEffectType.dicePoolMod,
      target: ["skill.active.Pistols", "skill.active.Longarms"],
      value: 0,
      scope: { relativeTo: "runner" },
    }))
  })

  it("highlights the schematic boxes the chosen Scope covers", () => {
    // Arrange
    renderWizard(true)

    // Act
    click(/^recoil reduction$/i)
    click(/this item and everything inside it/i)

    // Assert
    expect(screen.getByLabelText("Self (covered)")).toBeTruthy()
    expect(screen.getByLabelText("Children (covered)")).toBeTruthy()
    expect(screen.getByLabelText("Parent")).toBeTruthy()
  })
})
