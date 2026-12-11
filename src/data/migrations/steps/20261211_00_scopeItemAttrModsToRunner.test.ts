import { describe, expect, it } from "vitest"

import migration from "./20261211_00_scopeItemAttrModsToRunner.ts"

describe.concurrent("scopeItemAttrModsToRunner", () => {
  it("scopes an unscoped attrMod effect to the Runner", () => {
    // Arrange
    const character = {
      _data_: { items: { a: { name: "Wired Reflexes", effects: [{ type: "attrMod", target: "reaction", value: 2 }] } } },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a.effects).toEqual([
      { type: "attrMod", target: "reaction", value: 2, scope: { relativeTo: "runner" } },
    ])
  })

  it("keeps an attrMod effect's existing Scope", () => {
    // Arrange
    const effect = { type: "attrMod", target: "agility", value: 1, scope: { relativeTo: "self" } }
    const character = { _data_: { items: { a: { effects: [effect] } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.a.effects).toEqual([effect])
  })

  it("leaves other effect types and effect-less Items untouched", () => {
    // Arrange
    const character = {
      _data_: { items: { a: { effects: [{ type: "skillMod", target: "pistols", value: 1 }] }, b: { name: "Medkit" } } },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual(character)
  })

  it("is idempotent", () => {
    // Arrange
    const character = { _data_: { items: { a: { effects: [{ type: "attrMod", target: "body", value: 1 }] } } } }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
