import { render, screen } from "@testing-library/react"
import type { FC, PropsWithChildren } from "react"
import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { MetatypeType } from "#data/biology/metatypeData.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { createItem, createItemMap } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import { AwakeningType } from "#data/magic/awakeningType.ts"
import type { RunnerFactoryAfterBuildFn } from "#data/runner/runnerData.factory.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { RunnerStoreProvider } from "#state/runner/runnerStoreProvider.tsx"
import { createRunnerStateStore } from "#state/runnerState.ts"

import { RunnerHeaderSummary } from "./runnerHeaderSummary.tsx"

function renderWithRunner(afterBuild: RunnerFactoryAfterBuildFn, items: ItemCatalog = {}) {
  const runnerData = runnerDataFactory({ items, afterBuild })
  const store = createRunnerStateStore({ mode: "viewer", runner: runnerData })

  const Wrapper: FC<PropsWithChildren> = ({ children }) => (
    <RunnerStoreProvider store={store}>{children}</RunnerStoreProvider>
  )

  render(<RunnerHeaderSummary />, { wrapper: Wrapper })

  return store
}

describe("RunnerHeaderSummary", () => {
  it("shows the Runner's alias when one is set", () => {
    // Arrange / Act
    renderWithRunner((data) => {
      data.profile.name = "Legal Name"
      data.profile.alias = "Artemis"
    })

    // Assert
    expect(screen.getByText("Artemis")).toBeDefined()
    expect(screen.queryByText("Legal Name")).toBeNull()
  })

  it("falls back to the Runner's name when no alias is set", () => {
    // Arrange / Act
    renderWithRunner((data) => {
      data.profile.name = "Legal Name"
      data.profile.alias = ""
    })

    // Assert
    expect(screen.getByText("Legal Name")).toBeDefined()
  })

  it("lists non-zero attribute values inline, hiding attributes at zero", () => {
    // Arrange / Act
    renderWithRunner((data) => {
      data.attributes[AttributeKey.body] = 4
      data.attributes[AttributeKey.magic] = 0
    })

    // Assert
    expect(screen.getByText("BOD").nextElementSibling?.textContent).toBe("4")
    expect(screen.queryByText(/MAG/)).toBeNull()
  })

  it("shows current/max damage track values", () => {
    // Arrange / Act
    renderWithRunner((data) => {
      data.attributes[AttributeKey.body] = 2
      data.attributes[AttributeKey.willpower] = 2
      data.damage.physical = 3
      data.damage.stun = 1
    })

    // Assert: max = 8 + ceil(attribute / 2), per selectPhysicalTrack/selectStunTrack.
    expect(screen.getByText("Physical 3/9")).toBeDefined()
    expect(screen.getByText("Stun 1/9")).toBeDefined()
  })

  it("leaves out an AI's Matrix attribute rows (Rating/System/Firewall/Response/Signal)", () => {
    // Arrange / Act
    renderWithRunner((data) => {
      data.biology.metatype = MetatypeType.AI
      data.biology.awakening = AwakeningType.None
      data.attributes[AttributeKey.charisma] = 2
      data.attributes[AttributeKey.intuition] = 5
      data.attributes[AttributeKey.logic] = 4
      data.attributes[AttributeKey.willpower] = 3
    })

    // Assert
    expect(screen.getByText("LOG").nextElementSibling?.textContent).toBe("4")
    expect(screen.queryByText(/RTG/)).toBeNull()
    expect(screen.queryByText(/SYS/)).toBeNull()
    expect(screen.queryByText(/FWL/)).toBeNull()
    expect(screen.queryByText(/RSP/)).toBeNull()
    expect(screen.queryByText(/SIG/)).toBeNull()
  })

  it("leaves out the Matrix attributes an Active Commlink gives a Runner", () => {
    // Arrange / Act
    const [commlink] = createItem<ItemData>({
      name: "Hermes Ikon",
      itemType: ItemType.device,
      matrix: { attributes: { [AttributeKey.response]: 4, [AttributeKey.system]: 3 } },
    })
    renderWithRunner((data) => {
      data.gameState.matrix.activeCommlinkId = commlink.id
    }, createItemMap(commlink))

    // Assert
    expect(screen.queryByText("RSP")).toBeNull()
    expect(screen.queryByText("SYS")).toBeNull()
  })

  it("shows street cred as reputation and current karma", () => {
    // Arrange / Act — streetCred = floor(karma.total / 10) = floor(70 / 10) = 7
    renderWithRunner((data) => {
      data.karma.total = 70
      data.karma.current = 12
    })

    // Assert: Rep | streetCred - notoriety - publicAwareness = 7 - 0 - 2
    // (floor((7 + 0) / 3) = 2)
    expect(screen.getByText("Rep | 7 - 0 - 2")).toBeDefined()
    expect(screen.getByText("12")).toBeDefined()
  })
})
