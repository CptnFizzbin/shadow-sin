import type { Reducer } from "@reduxjs/toolkit"
import { combineReducers, createSlice } from "@reduxjs/toolkit"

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

const idSlice = createSlice({
  name: "id",
  initialState: NullUuid as RunnerData["id"],
  reducers: {},
})

// `kind` is a fixed constant for every RunnerData — never dispatched, mirrors idSlice above.
const kindSlice = createSlice({
  name: "kind",
  initialState: EntityKind.runner as RunnerData["kind"],
  reducers: {},
})

// `RunnerData` implements `EntityWithItems` with an always-degenerate value (Runner is never a
// child and never attaches to anything) — never dispatched, mirrors idSlice above.
const itemsSlice = createSlice({
  name: "items",
  initialState: { parentId: null, childIds: [] } as RunnerData["items"],
  reducers: {},
})

// Magic-advancement grades are only ever written by the karma-improvement
// apply flow (a direct `setState(produce(...))`, like spells/qualities), so
// no dispatched actions are needed — mirrors idSlice above.
const initiateGradeSlice = createSlice({
  name: "initiateGrade",
  initialState: 0 as RunnerData["initiateGrade"],
  reducers: {},
})

const submersionGradeSlice = createSlice({
  name: "submersionGrade",
  initialState: 0 as RunnerData["submersionGrade"],
  reducers: {},
})

// `combineReducers` warns ("Unexpected key...") about any state key it doesn't have a matching
// reducer for — since `name` is a real `RunnerData` key, it needs a leaf here even though
// `nameReducer` below (not this one) is what actually computes its value on every dispatch. This
// leaf's own output is irrelevant — `runnerRootReducer` overwrites it right after.
const namePassthroughSlice = createSlice({
  name: "name",
  initialState: "" as RunnerData["name"],
  reducers: {},
})

const domainReducer = combineReducers({
  kind: kindSlice.reducer,
  id: idSlice.reducer,
  name: namePassthroughSlice.reducer,
  _meta_: metaReducer,
  items: itemsSlice.reducer,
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
  initiateGrade: initiateGradeSlice.reducer,
  submersionGrade: submersionGradeSlice.reducer,
  _data_: combineReducers({
    featureFlags: featureFlagsReducer,
    items: gearReducer,
  }),
})

/**
 * Mirrors `RunnerData.name` (the `EntityBase.name` field) from `profile.alias || profile.name`.
 * `namePassthroughSlice` above satisfies `combineReducers`'s key-shape check but can't compute
 * the actual mirror: a leaf only ever sees its own previous slice value, not whichever of
 * `profile.alias`/`profile.name` *didn't* just change. So `runnerRootReducer` calls this directly
 * against `domainReducer`'s already-updated output instead, overwriting whatever the passthrough
 * leaf produced.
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
