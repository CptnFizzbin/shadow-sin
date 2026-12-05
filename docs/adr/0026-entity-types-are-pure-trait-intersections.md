# Entity types are pure trait intersections

**Status:** accepted

**Supersedes:** the "No new codebase-wide Zod schema-composition pattern" constraint in
[`docs/features/0015-entity-interface-decomposition.md`](../features/0015-entity-interface-decomposition.md), and the
matching Out of Scope item there; and the part of [ADR-0016](./0016-unify-redux-state.md)'s Phase 1 that has
Spirits and Sprites extend `EntityData`.

Entity types were built three ways at once: most extended a flat `EntityData` that gave every Entity a `rating` it
might not have, five kinds redeclared `id` and `name` by hand, and the capability interfaces from feature `0015` sat
beside them. The same field name meant different things on different types, and the Zod schemas copied every field
list again. We decide that every concrete Entity type is a pure intersection of named traits, and that each trait
gets its own exported Zod schema and guard, with every concrete schema composed from them. This lifts feature `0015`'s
ban on a codebase-wide Zod schema-composition pattern. The design and its rollout are in [`docs/features/0024-entity-trait-composition.md`](../features/0024-entity-trait-composition.md).

## Decision

- **A concrete Entity type is a `type` alias that intersects traits**, never an `interface` that extends them and
  never a type with fields of its own. What makes one type differ from another is which traits it takes and their
  type arguments (`EntityOf<K>`, `TypedAs<F, V>`, `CollectionOf<F, T>`, `EntityWithState<S>`,
  `EntityWithDamage<T>`). The one exception is ShadowSIN's own bookkeeping that isn't game data — a Runner's
  `_meta_` and `_data_` — which its type declares directly rather than through a trait.
- **Every trait is named `EntityWith*`**, apart from the generic building blocks above and `Credential`. A field only
  one type has goes in that type's `EntityWithFieldsFor<Type>` trait, so no game-data field is ever declared outside
  a trait.
- **A trait's fields mean the same thing on every type that takes it.** A name that would mean two things is renamed
  on all but one type, with a migration.
- **There is no shared `EntityData` base.** Code that accepts any Entity takes the union of the concrete types
  (`AnyEntity`) or the traits it needs.
- **Capabilities are opt-in.** Nothing is on every Entity except its identity (`EntityOf<K>`). A Rating is
  `EntityWithRating` or `Partial<EntityWithRating>`, chosen per type.
- **One schema and guard per trait.** Each trait exports a Zod schema and a type guard, and each concrete Entity
  schema is composed from its traits' schemas, mirroring its type. This lifts `0015`'s ban on a codebase-wide
  schema-composition pattern.

## Considered Options

- **Keep a shared `EntityData` base and add capability interfaces beside it** (feature `0015`'s shape). Rejected: the
  base keeps fields like `rating` on types where they mean nothing, and types that don't fit the base go on
  redeclaring its fields.
- **Empty `interface X extends A, B, C {}` per type.** Rejected: it invites fields to be added to the interface body,
  which is exactly the per-type drift this decision removes, and it adds nothing a `type` alias doesn't already say.
- **Keep the hand-written, flat Zod schemas** (`0015`'s position). Rejected: with types composed
  from traits, a flat schema per type repeats every trait's fields and drifts from the type as traits change. We
  accept the cost: a codebase-wide pattern that every Entity schema must follow.

## Consequences

- Code written against a trait — a selector, a guard, a form section — works on every type that takes it, without a
  per-type case.
- Renaming clashing fields, storing Force as a Rating and splitting Commlink from Device change stored data, so each
  needs a migration.
- Proposed ADRs that type an Entity scope or stack as `EntityData` (ADR-0014, ADR-0016, ADR-0017) keep their
  decisions and take `AnyEntity` in its place.
- A type's shape is spread over its traits; reading one type means following its trait list.
- Every Entity schema is rebuilt from trait schemas and each trait gains a guard. `0015`'s schema constraint no
  longer applies.
