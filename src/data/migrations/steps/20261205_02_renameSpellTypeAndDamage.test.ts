import { describe, expect, it } from "vitest"

import migration from "./20261205_02_renameSpellTypeAndDamage.ts"

describe.concurrent("renameSpellTypeAndDamage", () => {
  it("renames a Spell's type and damage", () => {
    // Arrange
    const character = { spells: [{ name: "Manabolt", type: "Mana", damage: "Physical" }] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.spells).toEqual([{ name: "Manabolt", spellType: "Mana", damageType: "Physical" }])
  })

  it("renames the Spell in a karma log entry", () => {
    // Arrange
    const character = {
      karma: {
        log: [
          { improvement: { type: "learnSpell", spell: { type: "Physical", damage: "Stun" } } },
          { improvement: { type: "learnQuality" } },
          {},
        ],
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.karma?.log).toEqual([
      { improvement: { type: "learnSpell", spell: { spellType: "Physical", damageType: "Stun" } } },
      { improvement: { type: "learnQuality" } },
      {},
    ])
  })

  it("handles a runner with no spells or karma log", () => {
    // Arrange
    const character = {}

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual({})
  })

  it("is idempotent", () => {
    // Arrange
    const character = { spells: [{ type: "Mana", damage: "Stun" }] }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
