import { produce } from "immer"
import * as uuid from "uuid"

import { MetatypeType } from "#data/biology/metatypeData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import { LifestyleType } from "#data/finances/lifestyleType.ts"
import { standardLifestyle } from "#data/finances/runnerLifestyle.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import { AwakeningType } from "#data/magic/awakeningType.ts"
import { LATEST_MIGRATION_TIMESTAMP } from "#data/migrations/migrations.ts"

import type { RunnerData } from "./runnerData.ts"

export type RunnerFactoryAfterBuildFn = (runner: RunnerData) => void

export function runnerDataFactory(options?: {
  items?: ItemCatalog
  afterBuild?: RunnerFactoryAfterBuildFn
}): RunnerData {
  const afterBuild = options?.afterBuild
  const items = options?.items

  const data: RunnerData = {
    kind: EntityKind.runner,
    id: uuid.v7(),
    name: "",
    _meta_: { sinVersion: LATEST_MIGRATION_TIMESTAMP, appVersion: null, lastExportDate: null },

    profile: {
      alias: "",
      name: "",
      archetype: "",
      description: "",
      personality: "",
    },

    lifestyle: standardLifestyle(LifestyleType.Squatter),

    biology: {
      metatype: MetatypeType.Human,
      awakening: AwakeningType.Mundane,
      gender: null,
      age: null,
      weight: null,
      height: null,
    },

    qualities: [],

    // The starting values of a Mundane Human. Written out because `data` can't import the attribute rules;
    // getAttributesValues.test.ts keeps them equal to what those rules derive.
    attributes: {
      body: 1,
      agility: 1,
      reaction: 1,
      strength: 1,
      charisma: 1,
      intuition: 1,
      logic: 1,
      willpower: 1,
      edge: 2,
      essence: 6,
      magic: 0,
      resonance: 0,
    },

    edge: {
      current: 0,
    },

    damage: {
      physical: 0,
      stun: 0,
      matrix: 0,
    },

    gameState: {
      matrix: {
        knownNodes: [],
        activePrograms: [],
      },
    },

    skills: {
      activeSkills: [],
      skillGroups: [],
      knowledgeSkills: [],
      languageSkills: [],
    },

    initiative: {
      passesCompleted: [],
    },

    tradition: null,

    spells: [],
    spirits: [],
    adeptPowers: [],
    complexForms: [],
    sprites: [],
    contacts: [],
    extendedTests: [],
    notes: "",

    initiateGrade: 0,
    submersionGrade: 0,

    karma: {
      total: 0,
      current: 0,
      log: [],
    },

    reputation: {
      ledger: [],
    },

    nuyen: {
      current: 0,
      loans: [],
      ledger: [],
    },

    items: { parentId: null, childIds: [] },

    _data_: {
      featureFlags: {},
      items: items ?? {},
    },
  }

  if (!afterBuild) {
    return data
  }

  return produce(data, (draft) => {
    afterBuild(draft as RunnerData)
  })
}
