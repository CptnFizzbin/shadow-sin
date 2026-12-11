import { describe, expect, it } from "vitest"

import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import { createItem, createItemMap } from "#data/items/itemData.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import {
  SpellCategory,
  SpellDamage,
  SpellDrainType,
  SpellDuration,
  SpellRange,
  SpellSustainTarget,
  SpellType,
} from "#data/magic/spellData.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { getItemCatalog } from "#data/runner/runnerData.ts"

import { GameEffectSelectors } from "./useGameEffects.ts"

// ---------------------------------------------------------------------------
// GameEffectSelectors.selectAll
// ---------------------------------------------------------------------------

describe("GameEffectSelectors.selectAll", () => {
  it("returns an empty array when no source has effects", () => {
    // Arrange
    const sheet = runnerDataFactory()

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toEqual([])
  })

  it("collects effects from qualities", () => {
    // Arrange
    const sheet = runnerDataFactory({
      afterBuild: (s) => {
        s.qualities = [
          {
            kind: EntityKind.quality,
            id: NullUuid,
            name: "Analytical Mind",
            polarity: "positive",
            effects: [{ type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1 }],
          },
        ]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(1)
    expect(effects[0]).toMatchObject({ type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1 })
  })

  it("collects effects from Implanted Items", () => {
    // Arrange
    const [synapticBooster] = createItem({
      name: "Synaptic Booster",
      itemType: ItemType.implant,
      state: ItemState.implanted,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({ items: createItemMap([synapticBooster]) })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(1)
    expect(effects[0]).toMatchObject({ type: GameEffectType.initiativeBonus, value: 1 })
  })

  it.each([
    [ItemState.active, 1],
    [ItemState.available, 0],
  ])("collects a %s drug's effects %i time(s)", (state, expectedCount) => {
    // Arrange
    const [jazz] = createItem({
      name: "Jazz",
      itemType: ItemType.consumable,
      state,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({ items: createItemMap([jazz]) })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(expectedCount)
  })

  it("ignores effects from unequipped gear", () => {
    // Arrange
    const [synapticBooster] = createItem({
      name: "Synaptic Booster",
      itemType: ItemType.implant,
      state: ItemState.available,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({ items: createItemMap([synapticBooster]) })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toEqual([])
  })

  it("ignores effects from gear with no stored state, which is Available", () => {
    // Arrange
    const [synapticBooster] = createItem({
      name: "Synaptic Booster",
      itemType: ItemType.implant,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({ items: createItemMap([synapticBooster]) })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toEqual([])
  })

  it("tags each effect with the id of its source", () => {
    // Arrange
    const qualityId = "00000000-0000-4000-8000-000000000001"
    const [booster] = createItem({
      name: "Synaptic Booster",
      itemType: ItemType.implant,
      state: ItemState.implanted,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({
      items: createItemMap([booster]),
      afterBuild: (s) => {
        s.qualities = [
          {
            kind: EntityKind.quality,
            id: qualityId,
            name: "Analytical Mind",
            polarity: "positive",
            effects: [{ type: GameEffectType.attrMod, target: [AttributeKey.logic, AttributeKey.intuition], value: 1 }],
          },
        ]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(2)
    expect(effects.find((e) => e.type === GameEffectType.attrMod)).toMatchObject({
      sourceId: qualityId,
      target: [AttributeKey.logic, AttributeKey.intuition],
    })
    expect(effects.find((e) => e.type === GameEffectType.initiativeBonus)).toMatchObject({ sourceId: booster.id })
  })

  it("collects effects from spells", () => {
    // Arrange
    const sheet = runnerDataFactory({
      afterBuild: (s) => {
        s.spells = [
          {
            kind: EntityKind.spell,
            id: NullUuid,
            name: "Increase Reflexes",
            spellType: SpellType.Physical,
            range: SpellRange.Touch,
            damageType: SpellDamage.Stun,
            category: SpellCategory.Health,
            drain: { type: SpellDrainType.Force, value: 0 },
            dealsDamage: false,
            duration: SpellDuration.Sustained,
            sustained: true,
            voluntaryTargetsOnly: false,
            effects: [{ type: GameEffectType.initiativeBonus, value: 2 }],
          },
        ]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(1)
    expect(effects[0]).toMatchObject({ type: GameEffectType.initiativeBonus, value: 2 })
  })

  it.each([
    { case: "isn't sustained", sustained: false, sustainedOn: undefined },
    { case: "is sustained on someone else", sustained: true, sustainedOn: SpellSustainTarget.Other },
  ])("skips effects from a sustainable spell that $case", ({ sustained, sustainedOn }) => {
    // Arrange
    const sheet = runnerDataFactory({
      afterBuild: (s) => {
        s.spells = [
          {
            kind: EntityKind.spell,
            id: NullUuid,
            name: "Increase Reflexes",
            spellType: SpellType.Physical,
            range: SpellRange.Touch,
            damageType: SpellDamage.Stun,
            category: SpellCategory.Health,
            drain: { type: SpellDrainType.Force, value: 0 },
            dealsDamage: false,
            duration: SpellDuration.Sustained,
            sustained,
            sustainedOn,
            voluntaryTargetsOnly: false,
            effects: [{ type: GameEffectType.initiativeBonus, value: 2 }],
          },
        ]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(0)
  })

  it("collects effects from complex forms", () => {
    // Arrange
    const sheet = runnerDataFactory({
      afterBuild: (s) => {
        s.complexForms = [
          {
            kind: EntityKind.complexForm,
            id: NullUuid,
            name: "Resonance Spike",
            rating: 3,
            effects: [{ type: GameEffectType.attrMod, target: AttributeKey.resonance, value: 1 }],
          },
        ]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(1)
    expect(effects[0]).toMatchObject({ type: GameEffectType.attrMod, target: AttributeKey.resonance })
  })

  it("collects effects from adept powers", () => {
    // Arrange
    const sheet = runnerDataFactory({
      afterBuild: (s) => {
        s.adeptPowers = [
          {
            kind: EntityKind.adeptPower,
            id: NullUuid,
            name: "Killing Hands",
            rating: 1,
            costPerRating: 0.5,
            effects: [{ type: GameEffectType.attrMod, target: AttributeKey.strength, value: 1 }],
          },
        ]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(1)
    expect(effects[0]).toMatchObject({ type: GameEffectType.attrMod, target: AttributeKey.strength })
  })

  it("collects and flattens effects from all sources", () => {
    // Arrange
    const [implant] = createItem({
      name: "Wired Reflexes",
      itemType: ItemType.implant,
      state: ItemState.implanted,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({
      items: createItemMap([implant]),
      afterBuild: (s) => {
        s.qualities = [
          {
            kind: EntityKind.quality,
            id: NullUuid,
            name: "Analytical Mind",
            polarity: "positive",
            effects: [
              { type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1 },
              { type: GameEffectType.attrMod, target: AttributeKey.intuition, value: 2 },
            ],
          },
        ]
        s.spells = [
          {
            kind: EntityKind.spell,
            id: NullUuid,
            name: "Increase Reflexes",
            spellType: SpellType.Physical,
            range: SpellRange.Touch,
            damageType: SpellDamage.Stun,
            category: SpellCategory.Health,
            drain: { type: SpellDrainType.Force, value: 0 },
            dealsDamage: false,
            duration: SpellDuration.Sustained,
            sustained: true,
            voluntaryTargetsOnly: false,
            effects: [{ type: GameEffectType.initiativeBonus, value: 2 }],
          },
        ]
        s.complexForms = [
          {
            kind: EntityKind.complexForm,
            id: NullUuid,
            name: "Resonance Spike",
            rating: 3,
            effects: [{ type: GameEffectType.attrMod, target: AttributeKey.resonance, value: 1 }],
          },
        ]
        s.adeptPowers = [
          {
            kind: EntityKind.adeptPower,
            id: NullUuid,
            name: "Killing Hands",
            rating: 1,
            costPerRating: 0.5,
            effects: [{ type: GameEffectType.recoilReduction, value: 1 }],
          },
        ]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toHaveLength(6)
    expect(effects).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1 }),
      expect.objectContaining({ type: GameEffectType.attrMod, target: AttributeKey.intuition, value: 2 }),
      expect.objectContaining({ type: GameEffectType.initiativeBonus, value: 1 }),
      expect.objectContaining({ type: GameEffectType.initiativeBonus, value: 2 }),
      expect.objectContaining({ type: GameEffectType.attrMod, target: AttributeKey.resonance, value: 1 }),
      expect.objectContaining({ type: GameEffectType.recoilReduction, value: 1 }),
    ]))
  })

  it("handles sources with no effects field gracefully", () => {
    // Arrange
    const sheet = runnerDataFactory({
      afterBuild: (s) => {
        s.qualities = [{ kind: EntityKind.quality, id: NullUuid, name: "Toughness", polarity: "positive" }]
        s.adeptPowers = [{
          kind: EntityKind.adeptPower,
          id: NullUuid,
          name: "Killing Hands",
          rating: 1,
          costPerRating: 0.5,
        }]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectAll({ runner: sheet, items: getItemCatalog(sheet) })

    // Assert
    expect(effects).toEqual([])
  })
})

// ---------------------------------------------------------------------------
// GameEffectSelectors.selectByType
// ---------------------------------------------------------------------------

describe("GameEffectSelectors.selectByType", () => {
  it("returns an empty array when there are no effects of that type", () => {
    // Arrange
    const sheet = runnerDataFactory()

    // Act
    const effects = GameEffectSelectors.selectByType(
      { runner: sheet, items: getItemCatalog(sheet) },
      { gameEffectType: GameEffectType.attrMod },
    )

    // Assert
    expect(effects).toEqual([])
  })

  it("returns only effects matching the requested type", () => {
    // Arrange
    const sheet = runnerDataFactory({
      afterBuild: (s) => {
        s.qualities = [
          {
            kind: EntityKind.quality,
            id: NullUuid,
            name: "Aptitude",
            polarity: "positive",
            effects: [
              { type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1 },
              { type: GameEffectType.initiativeBonus, value: 1 },
            ],
          },
        ]
      },
    })

    // Act
    const attrModEffects = GameEffectSelectors.selectByType(
      { runner: sheet, items: getItemCatalog(sheet) },
      { gameEffectType: GameEffectType.attrMod },
    )

    // Assert
    expect(attrModEffects).toHaveLength(1)
    expect(attrModEffects[0]).toMatchObject({ type: GameEffectType.attrMod, target: AttributeKey.logic })
  })

  it("collects matching effects across multiple sources", () => {
    // Arrange
    const [implant] = createItem({
      name: "Wired Reflexes",
      itemType: ItemType.implant,
      state: ItemState.implanted,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({
      items: createItemMap([implant]),
      afterBuild: (s) => {
        s.spells = [
          {
            kind: EntityKind.spell,
            id: NullUuid,
            name: "Increase Reflexes",
            spellType: SpellType.Physical,
            range: SpellRange.Touch,
            damageType: SpellDamage.Stun,
            category: SpellCategory.Health,
            drain: { type: SpellDrainType.Force, value: 0 },
            dealsDamage: false,
            duration: SpellDuration.Sustained,
            sustained: true,
            voluntaryTargetsOnly: false,
            effects: [{ type: GameEffectType.initiativeBonus, value: 2 }],
          },
        ]
      },
    })

    // Act
    const initiativeEffects = GameEffectSelectors.selectByType(
      { runner: sheet, items: getItemCatalog(sheet) },
      { gameEffectType: GameEffectType.initiativeBonus },
    )

    // Assert
    expect(initiativeEffects).toHaveLength(2)
    expect(initiativeEffects.map((e) => e.value)).toEqual(expect.arrayContaining([1, 2]))
  })
})

// ---------------------------------------------------------------------------
// GameEffectSelectors.selectGrantedBy
// ---------------------------------------------------------------------------

describe("GameEffectSelectors.selectGrantedBy", () => {
  it("returns an Item's effects, tagged with its id, even while the Item isn't applying them", () => {
    // Arrange
    const [booster] = createItem({
      name: "Synaptic Booster",
      itemType: ItemType.implant,
      state: ItemState.available,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({ items: createItemMap([booster]) })

    // Act
    const effects = GameEffectSelectors.selectGrantedBy(
      { runner: sheet, items: getItemCatalog(sheet) },
      { sourceId: booster.id },
    )

    // Assert
    expect(effects).toEqual([{ type: GameEffectType.initiativeBonus, value: 1, sourceId: booster.id, sourceName: "Synaptic Booster" }])
  })

  it("returns only the effects of the source asked for", () => {
    // Arrange
    const qualityId = "00000000-0000-4000-8000-000000000001"
    const [booster] = createItem({
      name: "Synaptic Booster",
      itemType: ItemType.implant,
      state: ItemState.implanted,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1 }],
    })
    const sheet = runnerDataFactory({
      items: createItemMap([booster]),
      afterBuild: (s) => {
        s.qualities = [
          {
            kind: EntityKind.quality,
            id: qualityId,
            name: "Analytical Mind",
            polarity: "positive",
            effects: [{ type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1 }],
          },
        ]
      },
    })

    // Act
    const effects = GameEffectSelectors.selectGrantedBy(
      { runner: sheet, items: getItemCatalog(sheet) },
      { sourceId: qualityId },
    )

    // Assert
    expect(effects).toEqual([{ type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1, sourceId: qualityId, sourceName: "Analytical Mind" }])
  })

  it("returns nothing for an id no source has", () => {
    // Arrange
    const sheet = runnerDataFactory()

    // Act
    const effects = GameEffectSelectors.selectGrantedBy(
      { runner: sheet, items: getItemCatalog(sheet) },
      { sourceId: "00000000-0000-4000-8000-000000000099" },
    )

    // Assert
    expect(effects).toEqual([])
  })
})

// ---------------------------------------------------------------------------
// GameEffectSelectors.selectAppliedTo
// ---------------------------------------------------------------------------

describe("GameEffectSelectors.selectAppliedTo", () => {
  const smartLinkBonus = { type: GameEffectType.dicePoolMod, target: "combat.attack", value: 2 } as const

  it("lands a Quality's effect on the Runner, never on an Item, whatever its Scope says", () => {
    // Arrange
    const [pistol] = createItem({ name: "Pistol", itemType: ItemType.weapon, state: ItemState.equipped })
    const sheet = runnerDataFactory({
      items: createItemMap([pistol]),
      afterBuild: (s) => {
        s.qualities = [
          {
            kind: EntityKind.quality,
            id: NullUuid,
            name: "Analytical Mind",
            polarity: "positive",
            effects: [{ type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1, scope: { relativeTo: "self" } }],
          },
        ]
      },
    })
    const state = { runner: sheet, items: getItemCatalog(sheet) }

    // Act
    const onRunner = GameEffectSelectors.selectAppliedTo(state, { appliedTo: "runner" })
    const onPistol = GameEffectSelectors.selectAppliedTo(state, { appliedTo: pistol.id })

    // Assert
    expect(onRunner).toEqual([expect.objectContaining({ type: GameEffectType.attrMod, sourceId: NullUuid })])
    expect(onPistol).toEqual([])
  })

  it("lands an Item's effect with no Scope on that Item only", () => {
    // Arrange
    const [pistol] = createItem({
      name: "Pistol",
      itemType: ItemType.weapon,
      state: ItemState.equipped,
      effects: [smartLinkBonus],
    })
    const sheet = runnerDataFactory({ items: createItemMap([pistol]) })
    const state = { runner: sheet, items: getItemCatalog(sheet) }

    // Act
    const onPistol = GameEffectSelectors.selectAppliedTo(state, { appliedTo: pistol.id })
    const onRunner = GameEffectSelectors.selectAppliedTo(state, { appliedTo: "runner" })

    // Assert
    expect(onPistol).toEqual([{ ...smartLinkBonus, sourceId: pistol.id, sourceName: "Pistol" }])
    expect(onRunner).toEqual([])
  })

  it("lands an Item's non-dicePoolMod effect with no Scope on the Runner", () => {
    // Arrange
    const [skillwire] = createItem({
      name: "Skillwire",
      itemType: ItemType.implant,
      state: ItemState.implanted,
      effects: [{ type: GameEffectType.skillMod, target: "pistols", value: 1 }],
    })
    const sheet = runnerDataFactory({ items: createItemMap([skillwire]) })
    const state = { runner: sheet, items: getItemCatalog(sheet) }

    // Act
    const onRunner = GameEffectSelectors.selectAppliedTo(state, { appliedTo: "runner" })
    const onSkillwire = GameEffectSelectors.selectAppliedTo(state, { appliedTo: skillwire.id })

    // Assert
    expect(onRunner).toEqual([expect.objectContaining({ type: GameEffectType.skillMod, sourceId: skillwire.id })])
    expect(onSkillwire).toEqual([])
  })

  it("lands an Item's effect scoped to the Runner on the Runner", () => {
    // Arrange
    const [reflexes] = createItem({
      name: "Wired Reflexes",
      itemType: ItemType.implant,
      state: ItemState.implanted,
      effects: [{ type: GameEffectType.initiativeBonus, value: 1, scope: { relativeTo: "runner" } }],
    })
    const sheet = runnerDataFactory({ items: createItemMap([reflexes]) })

    // Act
    const onRunner = GameEffectSelectors.selectAppliedTo(
      { runner: sheet, items: getItemCatalog(sheet) },
      { appliedTo: "runner" },
    )

    // Assert
    expect(onRunner).toEqual([expect.objectContaining({ type: GameEffectType.initiativeBonus, sourceId: reflexes.id })])
  })

  it("lands an attached Item's effect scoped to its parent on that parent only", () => {
    // Arrange
    const [smartgunSystem] = createItem({
      name: "Smartgun System",
      itemType: ItemType.other,
      state: ItemState.equipped,
      effects: [{ ...smartLinkBonus, scope: { relativeTo: "parent" } }],
    })
    const pistolAndSmartgun = createItem({ name: "Pistol", itemType: ItemType.weapon, state: ItemState.equipped }, [smartgunSystem])
    const [rifle] = createItem({ name: "Rifle", itemType: ItemType.weapon, state: ItemState.equipped })
    const sheet = runnerDataFactory({ items: createItemMap(pistolAndSmartgun, [rifle]) })
    const state = { runner: sheet, items: getItemCatalog(sheet) }

    // Act
    const onPistol = GameEffectSelectors.selectAppliedTo(state, { appliedTo: pistolAndSmartgun[0].id })
    const onRifle = GameEffectSelectors.selectAppliedTo(state, { appliedTo: rifle.id })
    const onSmartgun = GameEffectSelectors.selectAppliedTo(state, { appliedTo: smartgunSystem.id })

    // Assert
    expect(onPistol).toEqual([expect.objectContaining({ sourceId: smartgunSystem.id, value: 2 })])
    expect(onRifle).toEqual([])
    expect(onSmartgun).toEqual([])
  })

  it("lands nothing from an Item that isn't applying its effects", () => {
    // Arrange
    const [pistol] = createItem({
      name: "Pistol",
      itemType: ItemType.weapon,
      state: ItemState.available,
      effects: [smartLinkBonus],
    })
    const sheet = runnerDataFactory({ items: createItemMap([pistol]) })

    // Act
    const onPistol = GameEffectSelectors.selectAppliedTo(
      { runner: sheet, items: getItemCatalog(sheet) },
      { appliedTo: pistol.id },
    )

    // Assert
    expect(onPistol).toEqual([])
  })
})
