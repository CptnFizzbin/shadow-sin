# One Redux store per open Runner, with `RunnerState.items` as the canonical Item copy

**Status:** accepted; supersedes [ADR-0016](./0016-unify-redux-state.md) Phase 2 — its singleton store, its
`RunnerState` shape, its mode-aware persistence and its load-into-`current` route loading

## Context

[ADR-0016](./0016-unify-redux-state.md) set a Phase 2 target of one app-wide singleton store holding a `current` Runner
slot, a `cache` of saved Runners and a `builder` slice. What shipped merged the Runner and Builder stores into one
`RunnerState`, but kept a fresh store for each open Runner instead of one store for the app's lifetime. Since then the
code and the docs have disagreed about which shape is the design.

## Decision

Each mount of the Viewer, Builder or Editor creates its own `RunnerState` store for the one Runner it opens, and
discards it on unmount. There is no app-wide store and no `current` or `cache` slot: `RunnerState` holds the Runner, its
Items, the mode and the Builder bookkeeping directly.

- **`mode` is fixed when the store is created.** Switching between Viewer, Builder and Editor is a route change that
  creates a new store, never an action.
- **Persistence belongs to whoever creates the store.** Each mode passes its own change handler: the Viewer saves to
  the Runner's storage, while the Builder and Editor save drafts that reach the Runner's storage only on an explicit
  save. The store itself never decides where a Runner is saved.
- **`RunnerState.items` is the canonical Item catalog.** `useRunnerSelector` reads Items from it, Item actions write
  to it, and the saved `RunnerData` takes its `_data_.items` from it. The `_data_.items` copy inside
  `RunnerState.runner` is a mirror; new code reads and writes Items through `RunnerState.items` only. A cascade that
  needs both the Runner and its Items runs where it can see both slices, not inside the Runner's root reducer.
- Ad hoc UI stores stay outside `RunnerState`, as ADR-0016 already decided.

## Considered Options

- **One store per open Runner** ✅ — opening another Runner, or leaving one, is creating or discarding a store, so no
  reset action has to clear every slice correctly. A draft is abandoned by dropping its store, and tests build an
  isolated store the same way production does. The app is single-player and nothing reads two Runners at once.
- **The ADR-0016 singleton with a `current` slot.** Rejected: it needs load and reset actions that clear every slice,
  persistence that switches on `mode` inside the store, and a route-loader rewrite, to gain one DevTools timeline. The
  saved-Runner index it would have cached is already served by the persistence layer.
- **`RunnerState.runner._data_.items` as the canonical Item copy.** Rejected: Runner selectors, Item writes and the
  saved `RunnerData` already take Items from the top-level catalog, so making the nested copy canonical would move
  most readers.

## Consequences

- A route that re-runs its loader recreates the store from storage and drops changes not yet saved, so routes that own
  a store must not re-run their loader on navigation (#401).
- The duplicated Item reducers that keep the `_data_.items` mirror in step are a cost of this decision until the mirror
  is removed and `_data_.items` is built only when a Runner is saved (STA-12 in #695). Until then, Entity-scoped
  selectors and the Matrix cascades in the Runner's root reducer still read the mirror, and move to `RunnerState.items`
  as part of that work.
- Multi-Runner views, such as a GM screen, need their own design pass: they would hold several stores, or revisit this
  decision.
