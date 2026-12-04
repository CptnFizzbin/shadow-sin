import { describe, expect, it } from "vitest"

import { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { AgentData } from "#data/items/agentData.ts"
import type { ItemCharges } from "#data/items/itemCharges.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { setChargesUsed, setDamage } from "#state/runner/items/items.actions.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { createRunnerStateStore } from "#state/runnerState.ts"
import { makeAgent } from "#testUtils/fixtures/makeAgent.ts"

describe.concurrent("itemsRootReducer setDamage", () => {
  it("makes an Item's damage visible through the item selectors", () => {
    // Arrange
    const agent = makeAgent()
    const store = createRunnerStateStore({
      mode: "viewer",
      runner: runnerDataFactory({ items: { [agent.id]: agent } }),
    })

    // Act
    store.dispatch(setDamage({ itemId: agent.id, track: DamageTrackKey.matrix, value: 3 }))

    // Assert
    const storedAgent = ItemSelectors.selectById(store.getState(), { itemId: agent.id }) as AgentData
    expect(storedAgent.damage.matrix).toBe(3)
  })

  it("clamps a negative value to 0", () => {
    // Arrange
    const agent = makeAgent({ damage: { matrix: 2 } })
    const store = createRunnerStateStore({
      mode: "viewer",
      runner: runnerDataFactory({ items: { [agent.id]: agent } }),
    })

    // Act
    store.dispatch(setDamage({ itemId: agent.id, track: DamageTrackKey.matrix, value: -1 }))

    // Assert
    const storedAgent = ItemSelectors.selectById(store.getState(), { itemId: agent.id }) as AgentData
    expect(storedAgent.damage.matrix).toBe(0)
  })
})

describe.concurrent("itemsRootReducer setChargesUsed", () => {
  const makeStoreWith = (charges: ItemCharges | undefined) => {
    const item: ItemData = { ...makeAgent(), name: "NO2 Boost", charges }
    const store = createRunnerStateStore({
      mode: "viewer",
      runner: runnerDataFactory({ items: { [item.id]: item } }),
    })
    return { item, store }
  }

  it.for([
    { used: 2, expected: 2, case: "a count within the track" },
    { used: -1, expected: 0, case: "a negative count, clamped to 0" },
    { used: 5, expected: 3, case: "a count past the maximum, clamped to the maximum" },
  ])("stores $case", ({ used, expected }) => {
    // Arrange
    const { item, store } = makeStoreWith({ max: 3, used: 1, label: "Boosts" })

    // Act
    store.dispatch(setChargesUsed({ itemId: item.id, used }))

    // Assert
    const stored = ItemSelectors.selectById(store.getState(), { itemId: item.id })
    expect(stored?.charges).toEqual({ max: 3, used: expected, label: "Boosts" })
  })

  it("leaves an Item without Charges unchanged", () => {
    // Arrange
    const { item, store } = makeStoreWith(undefined)

    // Act
    store.dispatch(setChargesUsed({ itemId: item.id, used: 1 }))

    // Assert
    const stored = ItemSelectors.selectById(store.getState(), { itemId: item.id })
    expect(stored?.charges).toBeUndefined()
  })
})
