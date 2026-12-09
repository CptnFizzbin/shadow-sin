import { describe, expect, it } from "vitest"

import type { JsonObject } from "#common/json/jsonUtils.ts"

import migration from "./20250101_00_normalizeOldFormatCharacter.ts"

describe.concurrent("20250101_00_normalizeOldFormatCharacter", () => {
  it("leaves a character without characterId untouched", () => {
    // Arrange
    const character: JsonObject = { id: "abc", profile: { name: "Already new" } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toEqual(character)
  })

  it("moves root identity fields into profile and biology and renames characterId to id", () => {
    // Arrange
    const character: JsonObject = {
      characterId: "runner-1",
      name: "Jane Doe",
      alias: "Ghost",
      lifestyle: "Middle",
      lifestyleMonths: 3,
      age: 28,
      metatype: "Elf",
      awakening: "Magician",
      buildPoints: 400,
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toMatchObject({
      id: "runner-1",
      profile: {
        alias: "Ghost",
        name: "Jane Doe",
        streetCred: 0,
        notoriety: 0,
        lifestyle: { quality: "Middle", monthsPaid: 3 },
      },
      biology: { metatype: "Elf", awakening: "Magician", age: 28 },
    })
    for (const removed of ["characterId", "name", "alias", "lifestyle", "lifestyleMonths", "age", "metatype", "awakening", "buildPoints"]) {
      expect(result).not.toHaveProperty(removed)
    }
  })

  it("applies defaults when optional fields are missing", () => {
    // Arrange
    const character: JsonObject = { characterId: "runner-2", attributes: { edge: { value: 3 } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toMatchObject({
      profile: { alias: "", name: "" },
      biology: { metatype: "Human", awakening: "Mundane" },
      karma: { total: 0, current: 0 },
      nuyen: { current: 0, loans: [] },
      edge: { current: 3 },
      damage: { physical: 0, stun: 0, matrix: 0 },
      gear: {},
      spells: [],
      adeptPowers: [],
      complexForms: [],
      sprites: [],
    })
    expect(result.profile as JsonObject).not.toHaveProperty("lifestyle")
    expect(result.biology as JsonObject).not.toHaveProperty("age")
  })

  it("flattens attribute objects to plain numbers and keeps numeric attributes", () => {
    // Arrange
    const character: JsonObject = {
      characterId: "r",
      attributes: { body: { min: 1, max: 6, augMax: 9, value: 4 }, agility: 5 },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.attributes).toEqual({ body: 4, agility: 5 })
  })

  it("converts skill groups and language skills", () => {
    // Arrange
    const character: JsonObject = {
      characterId: "r",
      skills: {
        activeSkills: [{ name: "Pistols" }],
        knowledgeSkills: [{ name: "Lore" }],
        activeSkillGroups: [{ groupName: "Athletics", rating: 2 }],
        languageSkills: [
          { name: "English", isNative: true, rating: 0 },
          { name: "Sperethiel", isNative: false, rating: 3 },
        ],
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.skills).toEqual({
      activeSkills: [{ name: "Pistols" }],
      skillGroups: [{ name: "Athletics", rating: 2 }],
      knowledgeSkills: [{ name: "Lore" }],
      languageSkills: [
        { name: "English", rating: "native" },
        { name: "Sperethiel", rating: 3 },
      ],
    })
  })

  it("hoists awakened arrays to the top level", () => {
    // Arrange
    const character: JsonObject = {
      characterId: "r",
      awakened: { spells: ["s"], adeptPowers: ["p"], complexForms: ["c"], sprites: ["x"] },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toMatchObject({ spells: ["s"], adeptPowers: ["p"], complexForms: ["c"], sprites: ["x"] })
    expect(result).not.toHaveProperty("awakened")
  })

  it("keeps top-level arrays when there is no awakened object", () => {
    // Arrange
    const character: JsonObject = { characterId: "r", spells: ["s"] }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.spells).toEqual(["s"])
  })

  it("converts gear arrays to a record, normalising item types and linking licenses to SINs", () => {
    // Arrange
    const character: JsonObject = {
      characterId: "r",
      gear: [
        {},
        { itemType: "weapons" },
        { id: "sin1", itemType: "sins" },
        { id: "lic1", itemType: "licenses", sinId: "sin1" },
        { id: "w1", itemType: "weapons" },
        { id: "m1", itemType: "misc" },
        { id: "o1", itemType: "armor" },
        { id: "n1" },
      ],
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gear).toEqual({
      sin1: { id: "sin1", itemType: "sin", childIds: ["lic1"] },
      lic1: { id: "lic1", itemType: "license", parentId: "sin1" },
      w1: { id: "w1", itemType: "weapon" },
      m1: { id: "m1", itemType: "other" },
      o1: { id: "o1", itemType: "armor" },
      n1: { id: "n1", itemType: undefined },
    })
  })

  it("keeps a license whose SIN is missing without throwing", () => {
    // Arrange
    const character: JsonObject = {
      characterId: "r",
      gear: [{ id: "lic1", itemType: "license", sinId: "gone" }],
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gear).toEqual({ lic1: { id: "lic1", itemType: "license", parentId: "gone" } })
  })

  it("keeps gear that is already a record", () => {
    // Arrange
    const gear = { a: { id: "a", itemType: "weapon" } }
    const character: JsonObject = { characterId: "r", gear }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result.gear).toEqual(gear)
  })

  it("preserves existing karma, nuyen, edge and damage", () => {
    // Arrange
    const character: JsonObject = {
      characterId: "r",
      karma: { total: 9, current: 2 },
      nuyen: { current: 5, loans: [] },
      edge: { current: 1 },
      damage: { physical: 1, stun: 2, matrix: 3 },
      extra: "kept",
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result).toMatchObject({
      karma: { total: 9, current: 2 },
      nuyen: { current: 5, loans: [] },
      edge: { current: 1 },
      damage: { physical: 1, stun: 2, matrix: 3 },
      extra: "kept",
    })
  })

  it("is idempotent", () => {
    // Arrange
    const once = migration.up({ characterId: "r", name: "N", gear: [{ id: "a", itemType: "misc" }] })

    // Act
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
