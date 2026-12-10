import type { Reducer } from "@reduxjs/toolkit"
import { combineReducers } from "@reduxjs/toolkit"

import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { BuilderActions } from "#state/builder/builderStore.actions.ts"

import { adeptPowersReducer } from "./adeptPowers/adeptPowers.state.ts"
import { attributesReducer } from "./attributes/attributes.state.ts"
import { biologyReducer } from "./biology/biology.state.ts"
import { complexFormsReducer } from "./complexForms/complexForms.state.ts"
import { contactsReducer } from "./contacts/contacts.state.ts"
import { damageReducer } from "./damage/damage.state.ts"
import { edgeReducer } from "./edge/edge.state.ts"
import { extendedTestsReducer } from "./extendedTests/extendedTests.state.ts"
import { featureFlagsReducer } from "./featureFlags/featureFlags.state.ts"
import { pruneDanglingActiveCommlink, pruneDanglingActivePrograms } from "./gameState/matrix/matrix.cascade.ts"
import { matrixReducer } from "./gameState/matrix/matrix.state.ts"
import { initiativeReducer } from "./initiative/initiative.state.ts"
import { gearReducer } from "./items/items.state.ts"
import { karmaReducer } from "./karma/karma.state.ts"
import { lifestyleReducer } from "./lifestyle/lifestyle.state.ts"
import { metaReducer } from "./meta/meta.state.ts"
import { notesReducer } from "./notes/notes.state.ts"
import { nuyenReducer } from "./nuyen/nuyen.state.ts"
import { profileReducer } from "./profile/profile.state.ts"
import { qualitiesReducer } from "./qualities/qualities.state.ts"
import { reputationReducer } from "./reputation/reputation.state.ts"
import { RunnerActions } from "./runnerStore.actions.ts"
import { skillsReducer } from "./skills/skills.state.ts"
import { spellsReducer } from "./spells/spells.state.ts"
import { spiritsReducer } from "./spirits/spirits.state.ts"
import { spritesReducer } from "./sprites/sprites.state.ts"
import { traditionReducer } from "./tradition/tradition.state.ts"

/**
 * Builds a reducer for a `RunnerData` key that no action ever changes, so `combineReducers` has a
 * leaf for the key without a slice that has no reducers.
 *
 * @param initialState - the value the key holds until `RunnerActions.load` replaces the whole state
 * @returns a reducer that returns its state unchanged
 */
const constantReducer = <State>(initialState: State): Reducer<State> => (state = initialState) => state

// `name` is derived from `profile` by `nameReducer` below, which overwrites this leaf's output on
// every dispatch; the leaf only stops `combineReducers` warning about an unexpected `name` key.
const domainReducer = combineReducers({
  kind: constantReducer<RunnerData["kind"]>(EntityKind.runner),
  id: constantReducer<RunnerData["id"]>(NullUuid),
  name: constantReducer<RunnerData["name"]>(""),
  _meta_: metaReducer,
  items: constantReducer<RunnerData["items"]>({ parentId: null, childIds: [] }),
  attributes: attributesReducer,
  qualities: qualitiesReducer,
  karma: karmaReducer,
  nuyen: nuyenReducer,
  profile: profileReducer,
  lifestyle: lifestyleReducer,
  reputation: reputationReducer,
  biology: biologyReducer,
  contacts: contactsReducer,
  extendedTests: extendedTestsReducer,
  notes: notesReducer,
  skills: skillsReducer,
  spells: spellsReducer,
  spirits: spiritsReducer,
  complexForms: complexFormsReducer,
  sprites: spritesReducer,
  adeptPowers: adeptPowersReducer,
  tradition: traditionReducer,
  edge: edgeReducer,
  damage: damageReducer,
  gameState: combineReducers({ matrix: matrixReducer }),
  initiative: initiativeReducer,
  initiateGrade: constantReducer<RunnerData["initiateGrade"]>(0),
  submersionGrade: constantReducer<RunnerData["submersionGrade"]>(0),
  _data_: combineReducers({
    featureFlags: featureFlagsReducer,
    items: gearReducer,
  }),
})

/**
 * Mirrors `RunnerData.name` (the `EntityBase.name` field) from `profile.alias || profile.name`.
 * Runs against `domainReducer`'s already-updated output, because a leaf only sees its own slice
 * and so can't read both `profile.alias` and `profile.name`.
 */
const nameReducer = (profile: RunnerData["profile"]): RunnerData["name"] => profile.alias || profile.name

// A plain function, not `createReducer` — `domainReducer`'s own leaves (`edgeReducer`,
// `attributesReducer`, etc.) are each already immer-wrapped `createReducer`s. Wrapping this
// outer reducer in `createReducer` too would make `state` here an immer draft, so a leaf
// mutating its slice (e.g. `burnEdge` fanning out to both `edgeReducer` and `attributesReducer`)
// marks that draft modified — which immer then rejects once this function also explicitly
// returns a new value below ("An immer producer returned a new value *and* modified its draft").
export const runnerRootReducer: Reducer<RunnerData> = (state = runnerDataFactory(), action) => {
  if (BuilderActions.reset.match(action)) return runnerDataFactory()
  if (RunnerActions.load.match(action)) return action.payload

  // The matrix reducer can't see the Runner's Items, so Programs Running on a node an Item no longer
  // presents, and an Active Commlink that was removed, are cleared here once the Item change applies.
  const reduced = domainReducer(state, action)
  const next = pruneDanglingActiveCommlink(state, pruneDanglingActivePrograms(state, reduced))
  return { ...next, name: nameReducer(next.profile) }
}
