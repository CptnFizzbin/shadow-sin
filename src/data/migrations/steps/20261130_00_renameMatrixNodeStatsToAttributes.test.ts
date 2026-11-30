import { describe, expect, it } from "vitest"

import migration from "./20261130_00_renameMatrixNodeStatsToAttributes.ts"

describe.concurrent("20261130_00_renameMatrixNodeStatsToAttributes", () => {
  it("moves a Known Node's matrix stats to attributes", () => {
    // Arrange
    const character = {
      gameState: { matrix: { knownNodes: [{ matrix: { system: 4, firewall: 3, response: 2, signal: 1 } }] } },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gameState?.matrix?.knownNodes).toEqual([
      { attributes: { system: 4, firewall: 3, response: 2, signal: 1 } },
    ])
  })

  it("leaves an already-migrated Known Node unchanged", () => {
    // Arrange
    const character = { gameState: { matrix: { knownNodes: [{ attributes: { system: 5 } }] } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gameState?.matrix?.knownNodes).toEqual([{ attributes: { system: 5 } }])
  })

  it("keeps existing attributes over the legacy matrix stats when both are present", () => {
    // Arrange
    const character = { gameState: { matrix: { knownNodes: [{ matrix: { system: 1 }, attributes: { system: 6 } }] } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gameState?.matrix?.knownNodes).toEqual([{ attributes: { system: 6 } }])
  })

  it("does nothing for a Runner with no Matrix game state", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })
})
