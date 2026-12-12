import { describe, expect, it } from "vitest"

import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"

import {
  allowsMultipleTargets,
  defaultItemScope,
  hasTargetStep,
  initialEffectWizardStack,
  nextWizardFrame,
  popWizardFrame,
  pushWizardFrame,
  resolveEffectWithoutScopeStep,
} from "./effectWizardNavigation.ts"

describe.concurrent("effect wizard step stack", () => {
  it("pushes frames and pops back through each of them", () => {
    // Arrange
    const drilled = pushWizardFrame(pushWizardFrame(initialEffectWizardStack, { step: "target" }), { step: "target", groupId: "skill" })

    // Act
    const once = popWizardFrame(drilled)
    const twice = popWizardFrame(once)

    // Assert
    expect(drilled).toHaveLength(3)
    expect(once).toEqual([{ step: "type" }, { step: "target" }])
    expect(twice).toEqual([{ step: "type" }])
  })

  it("keeps the first frame when popping an already-minimal stack", () => {
    // Act
    const popped = popWizardFrame(initialEffectWizardStack)

    // Assert
    expect(popped).toEqual([{ step: "type" }])
  })
})

describe.concurrent("effect wizard auto-skip", () => {
  it("goes from Type to Target for an effect type with targets", () => {
    // Act
    const next = nextWizardFrame("type", { type: GameEffectType.attrMod, value: 0 }, true)

    // Assert
    expect(next).toEqual({ step: "target" })
  })

  it("offers Target for Dice Pool Modifiers, whose targets come from the Pool Id tree", () => {
    // Act / Assert
    expect(hasTargetStep(GameEffectType.dicePoolMod)).toBe(true)
  })

  it("skips Target for an effect type without targets and goes straight to Scope for an Item", () => {
    // Act
    const next = nextWizardFrame("type", { type: GameEffectType.initiativeBonus, value: 0 }, true)

    // Assert
    expect(next).toEqual({ step: "scope" })
  })

  it("skips Scope after Target when the source is not an Item", () => {
    // Act
    const next = nextWizardFrame("target", { type: GameEffectType.attrMod, target: "body", value: 0 }, false)

    // Assert
    expect(next).toBeNull()
  })

  it("finishes a targetless effect from a non-Item source straight after Type", () => {
    // Act
    const next = nextWizardFrame("type", { type: GameEffectType.recoilReduction, value: 1 }, false)

    // Assert
    expect(next).toBeNull()
  })

  it("resolves an effect finished without a Scope step to the whole Runner", () => {
    // Act
    const resolved = resolveEffectWithoutScopeStep({ type: GameEffectType.recoilReduction, value: 1 })

    // Assert
    expect(resolved.scope).toEqual({ relativeTo: "runner" })
  })

  it("allows several targets except for a specialization, which belongs to one skill", () => {
    // Act / Assert
    expect(allowsMultipleTargets(GameEffectType.skillMod)).toBe(true)
    expect(allowsMultipleTargets(GameEffectType.skillSpecializationMod)).toBe(false)
  })
})

describe.concurrent("defaultItemScope", () => {
  it("defaults to the Runner, except Dice Pool Modifiers, which default to the Item itself", () => {
    // Act / Assert
    expect(defaultItemScope(GameEffectType.attrMod)).toEqual({ relativeTo: "runner" })
    expect(defaultItemScope(GameEffectType.dicePoolMod)).toEqual({ relativeTo: "self" })
  })
})
