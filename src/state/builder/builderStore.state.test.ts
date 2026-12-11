import { describe, expect, it } from "vitest"

import { BuilderActions } from "./builderStore.actions.ts"
import { builderStateFactory, builderStoreReducer } from "./builderStore.state.ts"

describe.concurrent("BuilderActions.reset", () => {
  it("clears the starting nuyen", () => {
    // Arrange
    const state = builderStoreReducer(builderStateFactory(), BuilderActions.nuyen.setStartingNuyen(250000))

    // Act
    const next = builderStoreReducer(state, BuilderActions.reset())

    // Assert
    expect(next.nuyen.starting).toBeNull()
  })
})
