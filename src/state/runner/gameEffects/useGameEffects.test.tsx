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
// GameEffectSelectors.selectGrantedBy / selectAppliedTo
// ---------------------------------------------------------------------------

describe("GameEffectSelectors.selectGrantedBy and selectAppliedTo", () => {
  function makeSheetWithMountedWeapon() {
    const [weapon] = createItem({ name: "Mounted", itemType: ItemType.weapon, state: ItemState.active })
    const [autosoft] = createItem({
      name: "Autosoft",
      itemType: ItemType.program,
      state: ItemState.active,
      effects: [{
        type: GameEffectType.dicePoolMod,
        target: "combat.attack",
        value: 2,
        scope: { relativeTo: "siblings", itemType: ItemType.weapon },
      }],
    })
    const drone = { ...createItem({ name: "Drone", itemType: ItemType.vehicle, state: ItemState.active })[0] }
    const wiredDrone = { ...drone, items: { parentId: null, childIds: [weapon.id, autosoft.id] } }
    const wiredWeapon = { ...weapon, items: { parentId: drone.id, childIds: [] } }
    const wiredAutosoft = { ...autosoft, items: { parentId: drone.id, childIds: [] } }
    const sheet = runnerDataFactory({
      items: createItemMap([wiredDrone, wiredWeapon, wiredAutosoft]),
      afterBuild: (s) => {
        s.qualities = [{
          kind: EntityKind.quality,
          id: NullUuid,
          name: "Analytical Mind",
          polarity: "positive",
          effects: [{ type: GameEffectType.attrMod, target: AttributeKey.logic, value: 1 }],
        }]
      },
    })
    return { sheet, weapon: wiredWeapon, autosoft: wiredAutosoft }
  }

  it("selectGrantedBy returns only the effects a single source carries", () => {
    // Arrange
    const { sheet, autosoft } = makeSheetWithMountedWeapon()

    // Act
    const effects = GameEffectSelectors.selectGrantedBy(
      { runner: sheet, items: getItemCatalog(sheet) },
      { sourceId: autosoft.id },
    )

    // Assert
    expect(effects).toHaveLength(1)
    expect(effects[0]).toMatchObject({ type: GameEffectType.dicePoolMod, sourceId: autosoft.id })
  })

  it("selectAppliedTo lands a sibling-scoped effect on the sibling weapon but not the Runner", () => {
    // Arrange
    const { sheet, weapon } = makeSheetWithMountedWeapon()
    const state = { runner: sheet, items: getItemCatalog(sheet) }

    // Act
    const onWeapon = GameEffectSelectors.selectAppliedTo(state, { target: weapon.id })
    const onRunner = GameEffectSelectors.selectAppliedTo(state, { target: "runner" })

    // Assert
    expect(onWeapon.map((effect) => effect.type)).toEqual([GameEffectType.dicePoolMod])
    expect(onRunner.map((effect) => effect.type)).toEqual([GameEffectType.attrMod])
  })
})
