# src/state — Redux store

Runner state lives here, in one Redux Toolkit store per open Runner — not in React state or Context values. The
store's shape, how it's created, and its selector/dispatch hooks are defined in this directory; see
`docs/adr/0029-one-store-per-open-runner.md` for the design and `docs/features/0022-src-sections.md` →
"Placement rules" for what belongs in this section.

- Every write goes through a dispatched action and the domain reducers — never replace state wholesale from outside
  a reducer.
- Components and hooks dispatch Runner writes with `useRunnerStoreDispatch`
  (`src/state/runner/runnerStore.dispatch.ts`) — the one Runner dispatch hook. Don't add a parallel
  `useDispatch.withTypes` hook for the Runner store (#711).
- A cascade (removing or fixing state that a change left dangling) belongs in the slice reducer that owns both
  sides when one does. When no single slice can see both sides, it runs as a post-pass after the domain reducers, in
  the reducer that combines both sides: the Runner's root reducer when both are inside the Runner, the `RunnerState`
  reducer when one side is the Item catalog. Either way it is a pure function of the state before and after the action
  that returns the new state untouched when there is nothing to fix.
- Store instances are stable — never re-create one on every render.
- When adding a slice, follow the layout of an existing sibling domain folder rather than inventing a new shape.
- Small ad hoc UI stores (dice, Karma-spend staging, ...) are not part of the Runner store (`src/state/runner/`):
  each gets its own `src/state/<feature>/` folder and wraps `configureStore` via the compat-store helper in
  `src/state/reduxToolkit/`. The dialog stack is the exception: the dialog controller package
  (`@cptn-fizzbin/dialog-ctrl`) is headless and Redux-free, so it keeps its open state in a plain store.
- A new ad hoc store's folder uses feature-prefixed camelCase file names and has a `<feature>Store.ts` entry point
  holding the store (or its class) and its dispatch/selector hooks. Split out slice, actions, selectors and data
  files (`<feature>Slice.ts`, `<feature>Slice.actions.ts`, ...) only when the store is backed by a Redux Toolkit
  slice, and keep tests beside the file they cover. Non-store logic gets its own file in the same folder. See
  `src/state/initiativeTracker/` for a slice-backed reference; move an existing store that differs toward this
  layout when you touch it.
- The root domain type is `RunnerData`. The older `character` naming deliberately survives only in the migration
  subsystem and localStorage key literals — see `docs/adr/0001-runner-data-not-character-sheet.md`.
