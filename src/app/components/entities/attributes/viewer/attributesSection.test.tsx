import { render, screen } from "@testing-library/react"
import type { FC, PropsWithChildren } from "react"
import { describe, expect, it } from "vitest"

import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { createItem, createItemMap } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { RunnerStoreProvider } from "#state/runner/runnerStoreProvider.tsx"
import { createRunnerStateStore } from "#state/runnerState.ts"

import { AttributesSection } from "./attributesSection.tsx"

describe("AttributesSection", () => {
  it("shows the Matrix attributes a Runner's Active Commlink gives them", () => {
    // Arrange
    const [commlink] = createItem<ItemData>({
      name: "Hermes Ikon",
      itemType: ItemType.device,
      matrix: { attributes: { [AttributeKey.response]: 4, [AttributeKey.system]: 3 } },
    })
    const runner = runnerDataFactory({
      items: createItemMap(commlink),
      afterBuild: (data) => {
        data.gameState.matrix.activeCommlinkId = commlink.id
      },
    })
    const store = createRunnerStateStore({ mode: "viewer", runner })
    const Wrapper: FC<PropsWithChildren> = ({ children }) => (
      <RunnerStoreProvider store={store}>{children}</RunnerStoreProvider>
    )

    // Act
    render(<AttributesSection />, { wrapper: Wrapper })

    // Assert
    expect(screen.getByText("RSP").nextElementSibling?.textContent).toBe("4")
    expect(screen.getByText("SYS").nextElementSibling?.textContent).toBe("3")
  })
})
