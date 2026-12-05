# Entity Interface Decomposition

> **Status:** In Progress
>
> **GitHub Issues / PRs:**
> [#530](https://github.com/CptnFizzbin/shadow-sin/issues/530) (Slice 1: `kind` discriminant),
> [#531](https://github.com/CptnFizzbin/shadow-sin/issues/531) (Slice 2: Vehicle → `attributes`),
> [#532](https://github.com/CptnFizzbin/shadow-sin/issues/532) (Slice 3: `damage` universalization),
> [#533](https://github.com/CptnFizzbin/shadow-sin/issues/533) (Slice 4, replaced by the Matrix
> presence slices A–C below), [#534](https://github.com/CptnFizzbin/shadow-sin/issues/534) (Slice 5:
> `EntityWithItems` + `_data_` split), [#535](https://github.com/CptnFizzbin/shadow-sin/issues/535)
> (Slice 6: Rating sentinel → `isReal`/`isNative`)

Decompose the flat `EntityData` interface into composable capability interfaces
(`EntityWithAttrs`, `EntityWithDamage`, `EntityWithItems`) so that selectors
(`AttrSelector`, `DamageSelector`, ...) can be written once against a capability interface and
reused across Runner and every Entity kind, instead of each domain re-implementing its own
attribute/damage access. Closes the open "Shared abstraction?" question in
[`docs/features/0008-entity-status-sheets.md`](./0008-entity-status-sheets.md).

Also retires `EntityData.rating`'s string-sentinel pattern (`Rating<TSentinel>`): `rating` becomes
a plain `number`, and the three current sentinel users (`SinData`/`LicenseData`'s `"real"`,
`LanguageSkillData`'s `"native"`) each gain an explicit `isReal`/`isNative` flag instead, alongside
an optional `rating`. This is a migration on **shipped** behavior, not a green-field type
change — see Constraints below.

## Open Questions

All resolved as of `/to-spec` (see linked Issues above for the per-slice specs each resolution feeds
into):

- [x] **Exact `EntityKind` string values** — settled as the Rough Interface Sketch's union below:
      `"runner" | "item" | "spirit" | "sprite" | "matrixNode" | "quality" | "spell" |
      "complexForm" | "adeptPower"`. `itemType`/`spiritType`/etc. stay as second-level
      discriminants under `kind`. See #530.
- [x] **`attributes` fallback when `rating` is also absent** — confirmed: resolves to `0`, matching
      `selectAttrBase`'s existing `?? 0` convention. See #530.
- [x] **Backfill vs. forward-only** — resolved: Matrix presence is backfilled by migration onto
      every persisted Entity that already has a Matrix side (Known Nodes and Items), not left
      forward-only. See "Matrix presence" below and
      [ADR-0023](../adr/0023-matrix-presence-on-the-entity.md).
- [x] **Program "loaded"/"running" states** — resolved as deferred, not designed here; stays out of
      scope for this feature and remains tracked as future work against
      `docs/features/0014-matrix-interactions.md`'s `ActiveProgram` model. See Out of Scope below.
- [x] **`accel`/`pilot`/`sensor` AttributeKey membership rulebook citation** — resolved by explicit
      project decision to waive the citation requirement for this feature: `pilot`/`sensor` join
      `AttributeKey`, `accel` stays a plain Vehicle field (same as `speed`), per the provisional
      call already recorded below — **no SR4A page citation was obtained**. This is a deliberate,
      recorded exception to AGENTS.md's citation policy for this feature only, not a precedent for
      skipping citations elsewhere. See #531.

## Migration Plan

Six independently-shippable slices; `kind` is the only foundational one (everything else's
per-`kind` selector dispatch depends on it existing first). Numbers below start at `026` (next
available) but are illustrative — actual numbers depend on what else lands first.

| # | Slice | Migration(s) | Spec ticket(s) |
|---|-------|--------------|----------------|
| 1 | `kind` discriminant | **One** migration (`026_addEntityKind.ts`) covering every `RunnerData` subtree (`gear`, `spirits`, `sprites`, `gameState.matrix.knownNodes`, `qualities`, `spells`, `complexForms`, `adeptPowers`) plus `RunnerData` itself — one coherent concern, not split per-collection | #530 |
| 2 | Vehicle → `attributes` | One migration moving `handling`/`armor`/`body`/`pilot`/`sensor` into `attributes` (`accel`/`speed` stay put) | #531 (citation requirement waived, see Open Questions) |
| 3 | `damage` universalization | **One** migration for Vehicle only: `SpiritData`/`SpriteData` already declare `damage` as required and structurally satisfy `Partial<Record<DamageTrackKey, number>>` (type-only, no migration). `VehicleData.damage` is currently optional — `021_flattenVehicleDamage.ts` only rewrote the old nested shape, it never guaranteed the field's presence — so a vehicle that predates damage tracking can still have no `damage` at all. Making `VehicleData` implement `EntityWithDamage` requires dropping the `?` and backfilling `damage: {}` on any Vehicle missing it. Shipped as stage 4 of [`0024`](./archive/0024-entity-trait-composition.md) | #532 |
| 4 | Matrix presence | Replaced by slices A–C under "Matrix presence" below | #533 (superseded) |
| 5 | `EntityWithItems` + `_data_` split | One migration: nest `ItemData.parentId`/`childIds` under `items` (names unchanged); add `items: { parentId: null, childIds: [] }` to `RunnerData`; move `RunnerData.gear` → `RunnerData._data_.items` | #534 |
| 6 | Rating sentinel → `isReal`/`isNative` | **Three** migrations, one each for `SinData`, `LicenseData`, `LanguageSkillData` (same transform shape, different record types — matches the `024_normalizeArmorRating.ts` precedent), each with its own `*.test.ts` | #535 — one ticket covering all three, same feature, ships together, despite the file-level split |

Slice 6 also needs a full pass over the ~20 call sites currently doing `rating === "real"` /
`rating === "native"` (dice-pool sizing, cost calculation, display, form fields — see
the language skill list/improvement components).

## Matrix presence

Settled in a design grilling session; see
[ADR-0023](../adr/0023-matrix-presence-on-the-entity.md) for the decision and its rules. It
replaces Slice 4 (#533) and the separate stored Matrix Entity from
[`0018-matrix-entities.md`](./0018-matrix-entities.md).

### What goes where

- **On the Entity:** everything the Entity already is — its name, source, Rating, GameEffects
  and, where it has them, its own attributes. These are never repeated in `matrix`.
- **In the Entity's `matrix` field:** only what makes its Matrix node differ from the Entity: a
  Node Type, Matrix Attribute values that shouldn't come from the Rating, GameEffects that belong
  to the node alone, and the node's wireless antenna. An Entity that inherits its ancestor's node
  stores none of these.
- **On the Entity's type:** the presence an Entity of that type has while its own `matrix` is
  unset. A type can default to no node, to sharing its ancestor's node, or to a node with some
  parts already set (a Credstick's low System and high Firewall, wireless off). An Entity's own
  `matrix` sits on top of its type's preset parts rather than replacing them.
- **On a MatrixNode (Known Node):** the whole node. It has no parent to fill from and never has a
  `matrix` field of its own.
- **Code:** each piece goes in the `src/` section that
  [`0022-src-sections.md`](./0022-src-sections.md) → "Placement rules" picks for it. The shape and
  each type's default presence are stored-data shape, working out a node is a rule, and looking one up
  for an Entity in the Runner store is state.

### Slices

| Slice | Scope | Status |
|-------|-------|--------|
| A | The `matrix` field and each type's default presence, working out an Entity's node, and a migration moving each Known Node's stats into `attributes`. Every reader of Matrix stats moves onto the worked-out node | In review |
| B | A migration folding Item device stats and the `matrixDisabled` opt-out into `matrix`, and the device form rewired to match. Blocked by A | In review |
| C | One lookup across every node — Known Nodes and Entities' worked-out nodes — so a Program can run on the Runner's own Items. Blocked by A | In review |

A device's own rating is a node-only value, separate from the Item's Rating, so Slice B moves it
into `matrix`. Keeping it apart means an Item that also has its own Rating doesn't lose one of the
two.

An attachment's Matrix presence can't be switched in the Item form. Saved through the form, an
attachment shares its nearest ancestor's node unless its type defaults to no node, in which case
it has none. A stored `matrix` of `true` or an object can still give an attachment
its own node.

## Constraints

- `AttributeKey` remains the single, dice-pool-test-relevant enum. New members added for Vehicle
  stats must each have a real Attribute+Skill-style test use per SR4A rules — not added merely
  because a value exists on some Entity. Settled: `handling`, `armor`, `body`, `pilot`, `sensor`
  join `AttributeKey`; `accel` and `speed` stay as Vehicle's own plain fields (not independently
  tested) — `pilot`/`sensor`'s membership ships without a rulebook citation, an explicit,
  recorded waiver of AGENTS.md's citation policy for this feature only (see Open Questions).
- No new codebase-wide Zod schema-composition pattern — lifted by
  [ADR-0026](../adr/0026-entity-types-are-pure-trait-intersections.md), which composes every Entity schema from
  per-trait schemas; [`0024`](./archive/0024-entity-trait-composition.md) carries that out. Every existing schema (`ArmorDataSchema`,
  `MatrixNodeDataSchema`, ~12 others) hand-duplicates its full field list today, several not yet
  wired to a real validator ("kept for parity" per `ArmorDataSchema`'s own comment) — cleaning
  that up is a separate dead-code pass, not this feature's problem. The only place this feature
  introduces any reuse is inside each new discriminated-union schema (`SinDataSchema`,
  `LicenseDataSchema`, `LanguageSkillDataSchema`): a private, file-local base `z.object` that both
  union branches `.extend()`, so the ~15 shared `ItemData`/`EntityData` fields aren't duplicated
  twice in the same file. That base is never exported and doesn't touch any other schema.
- `EntityWithItems` (Attachment position) stays single-parent. `RunnerData` implements it
  (always-degenerate `{ parentId: null, childIds: [] }`) alongside `ItemData`, but no other Entity
  kind does — see the Rough Interface Sketch for why the line is drawn there. The
  `MatrixNode`-hosts-`Program` relationship is many-to-many (`docs/features/0014`'s
  `ActiveProgram`) and must never be forced through this single-`parentId` shape.
- `parentId`/`childIds` keep their current names — `GLOSSARY.md`'s existing note about a pending
  rename to `attachmentIds`/`attachedToId` is superseded by this decision and needs removing, not
  just left stale, as part of this feature's `GLOSSARY.md` edits.
- `RunnerData._data_` is a new, Runner-only, generalized internal-storage field — sibling to the
  existing `_meta_` (migration-version bookkeeping) and `ItemData._state` (transient tracking)
  underscore-wrapped fields, not a blanket addition to `EntityData`. `RunnerData.gear` moves into
  `_data_.items: ItemContainer`; nothing else lives there yet, but the field exists as a general
  escape hatch, not a single-purpose one.
- Spirit's attributes stay derived (`calculateSpiritAttributes`), never materialized into stored
  data — matches the "derive, don't snapshot" precedent from
  [`docs/adr/0023-matrix-presence-on-the-entity.md`](../adr/0023-matrix-presence-on-the-entity.md)
  (an Entity's Matrix node is worked out from the Entity rather than stored, so it can't drift
  after the Entity's Rating changes; the same reasoning applies to Spirit's
  `force`/`spiritType`-derived attributes).
- `GLOSSARY.md` is canonical — the **Entity** glossary revision (folding in Runner as a formal
  Entity; replacing the inline kind-listing with a pointer at the `kind` discriminant) is part of
  this feature's scope, not incidental drift, and lands as an explicit edit before/alongside
  implementation.
- Every structural change here needs new, additive migrations — no editing existing migration
  files.
- `SinData`/`LicenseData`/`LanguageSkillData` gain an explicit `isReal`/`isNative` flag plus an
  optional `rating?: number` (`isNative` equivalent for Language) — a plain flat shape, not a
  discriminated union. `rating` is only meaningful — and only ever set — when `isReal`/`isNative`
  is `false`, but that relationship isn't enforced by the type system; consumers branch on the
  flag explicitly. `SinData`/`LicenseData` share this shape as a new `EntityTrait`, `Credential`
  (`src/system/entities/traits/credential.ts`), alongside the existing `EntityWithAttrs`/
  `EntityWithDamage`/`EntityWithItems`/`EntityWithQualities`; `LanguageSkillData` isn't an Entity
  and uses `isNative` rather than `isReal`, so it declares the same shape standalone rather than
  implementing `Credential`. (Revised from this doc's original discriminated-union proposal — see
  #535.)

## Domain Notes

- **Entity** (`GLOSSARY.md`) — revised as part of this feature: Runner is added as a formal
  Entity (previously the glossary listed Entity's covered kinds explicitly and did not include
  Runner; several other glossary entries — e.g. **GameEffect** sources — describe Runner and
  Entity as distinct). The glossary entry stops enumerating covered kinds inline and instead
  points at the `kind` discriminant as the source of truth.
- **Matrix Presence**, **Inherit**, **Wireless** (`GLOSSARY.md`) — new; **Matrix Entity**
  revised. See "Matrix presence" above.
- **`EntityWithAttrs`**, **`EntityWithDamage`**, **`EntityWithItems`**, **`kind`** — new terms, to
  be added to `GLOSSARY.md`.
- **Attachment** (`GLOSSARY.md` Relationships section) — revised: drop the note about a pending
  `attachmentIds`/`attachedToId` rename, superseded by keeping `parentId`/`childIds` as-is. Add
  that `RunnerData` also implements `EntityWithItems`, always with a degenerate empty value.
- **`kind`** also resolves a need independent of selector ergonomics: polymorphic spellcaster
  resolution, where a Spell's caster may be a Runner or a Spirit and the resolving code can't
  assume which at compile time.
- **Rating** (`GLOSSARY.md`) — revised: drops "a few ratings use a special sentinel instead of a
  number for an unrated/default case." `rating` is always a plain `number` now; the previous
  sentinel cases each get their own explicit flag (`isReal` on SIN/Licence, `isNative` on Language)
  instead of overloading `rating` itself.
- **`isReal`**, **`isNative`** — new terms, to be added to `GLOSSARY.md`. `isReal` already existed
  informally as a derived local variable in License Quick-Buy
  (`docs/features/0001-license-quick-buy.md`); this promotes it to a real stored field.

## Rough Interface Sketches

_High-level shapes only — no implementation code._

```ts
// Settled — see Open Questions above.
type EntityKind =
  | "runner" | "item" | "spirit" | "sprite" | "matrixNode"
  | "quality" | "spell" | "complexForm" | "adeptPower"

interface EntityData {
  kind: EntityKind
  id: string
  name: string
  description?: string
  source?: SourceData
  effects?: GameEffectData[]
  rating?: number
  /** Matrix presence — see "Matrix presence" above. `false`: Matrix features removed, no node.
   *  `undefined`: the type's default. `true` (or `{}`): a node of the Entity's own, filled from the
   *  Entity and its type's preset parts. An object: a node of its own, recording only what differs
   *  from the Entity and its type's presets.
   *  `"inherit"`: the nearest ancestor's node. A MatrixNode never carries this field. */
  matrix?: boolean | "inherit" | Partial<MatrixNodeData>
}

/** Anything with a stat block. `attributes` is always the full AttributeKey-keyed bag; entries
 *  that don't apply to this Entity kind are simply absent (resolved to 0 downstream). */
interface EntityWithAttrs {
  attributes: Partial<Record<AttributeKey, number>>
}

/** Anything with a damage track. Tracks that don't apply to this Entity kind are absent
 *  (resolved to 0 downstream) rather than typed out per implementer. */
interface EntityWithDamage {
  damage: Partial<Record<DamageTrackKey, number>>
}

interface MatrixNodeData extends EntityData {
  kind: "matrixNode"
  attributes: Partial<Record<AttributeKey, number>>
  nodeType: NodeType
  /** `true`: reachable wirelessly; `false`: antenna switched off; `"removed"`: antenna taken out
   *  for good. Unset counts as `true`. */
  wireless?: boolean | "removed"
}

/** Item-to-Item Attachment position. Implemented by `ItemData` (real values) and `RunnerData`
 *  (always `{ parentId: null, childIds: [] }` — Runner is never a child and never attaches to
 *  anything itself; it exists on Runner only so a caller holding any `EntityWithItems` doesn't
 *  need a special case). Every other Entity kind (Spirit, Sprite, MatrixNode, Quality, Spell,
 *  ComplexForm, AdeptPower) does NOT implement this — unlike `kind`, which is always meaningful
 *  everywhere, this would be permanent, unconditional dead weight for anything that isn't Item or
 *  Runner, so the line is drawn narrower here. */
interface EntityWithItems {
  items: {
    parentId: string | null
    childIds: string[]
  }
}

/** The actual bulk item collection — what `RunnerData.gear` is today. Deliberately NOT part of
 *  `EntityWithItems` or any capability interface: it's internal storage, not a per-Entity
 *  capability, and giving it the field name `items` would collide with `EntityWithItems.items`
 *  on the one type (`RunnerData`) that needs both. */
type ItemContainer = Record<UUID, ItemData>

interface RunnerData extends EntityWithItems {
  _meta_: RunnerMeta
  /** Generalized internal storage, sibling to `_meta_` — not domain data itself, a bucket for it.
   *  `items` is the first (and so far only) occupant. Pulled out via its own hook
   *  (e.g. `useRunnerItemsData()`) for passing into any selector that needs to dereference an
   *  `EntityWithItems.items.childIds` list into real `ItemData` objects. */
  _data_: {
    items: ItemContainer
  }
  // ...existing fields
}

// selectEntityAttr dispatches per `kind` internally (memoized for computed cases, e.g. Spirit's
// force/spiritType-derived attributes), so callers get one accessor regardless of storage shape.
declare function selectEntityAttr(key: AttributeKey): (entity: EntityData & EntityWithAttrs) => number

// Rating's string-sentinel pattern (Rating<TSentinel>) is retired; EntityData.rating is a plain
// number. The three current sentinel users gain an explicit isReal/isNative flag plus an
// optional rating instead of overloading `rating` with a string case — a plain flat shape, not a
// discriminated union; `rating` is only meaningful (and only ever set) when the flag is false.
// SinData/LicenseData share this shape as a new EntityTrait, `Credential` (alongside
// EntityWithAttrs/EntityWithDamage/EntityWithItems/EntityWithQualities); LanguageSkillData isn't
// an Entity and uses `isNative` rather than `isReal`, so it declares the same shape standalone:

interface Credential {
  isReal: boolean
  rating?: number
}

interface SinData extends ItemData, Credential {
  itemType: ItemType.sin
}

interface LicenseData extends ItemData, Credential {
  itemType: ItemType.license
}

interface LanguageSkillData {
  name: string
  isNative: boolean
  rating?: number
  lingo?: string
}
```

## Out of Scope

- Program "loaded"/"running" lifecycle states — belongs to a future pass on
  `docs/features/0014-matrix-interactions.md`'s `ActiveProgram` model, not this decomposition.
- Retrofitting the rest of the codebase's flat, duplicated Zod schemas onto a composable pattern —
  out of scope for this feature; this feature's own new schemas use a private per-file base only.
  [`0024`](./archive/0024-entity-trait-composition.md) does the retrofit under
  [ADR-0026](../adr/0026-entity-types-are-pure-trait-intersections.md).
- MatrixNode/Commlink StatusSheet UI, Matrix Test dice pool computation — unrelated to this doc.
- Citing the actual SR4A rulebook passage justifying `pilot`/`sensor`'s `AttributeKey`
  membership — the requirement was explicitly waived for this feature (see Open Questions); no
  follow-up citation task is implied by this doc.

## Related Features

- [`docs/features/0008-entity-status-sheets.md`](./0008-entity-status-sheets.md) — this doc
  answers 0008's open "Shared abstraction?" question.
- [`docs/features/0014-matrix-interactions.md`](./0014-matrix-interactions.md) — this doc replaces
  0014's `EntityData.matrix?: true | MatrixStats` sketch with the Matrix presence shape from
  [ADR-0023](../adr/0023-matrix-presence-on-the-entity.md); 0014's `ActiveProgram`
  many-to-many relationship is explicitly out of `EntityWithItems`'s scope and stays untouched.
- [`docs/adr/0010-entity-card-composition.md`](../adr/0010-entity-card-composition.md) — precedent
  this doc must stay compatible with: ADR-0010 solved Entity category variance at the *component*
  layer (tiered `CardElements`); this doc solves a related but distinct variance at the *data/
  selector* layer. The two should be read together, not conflated.
- [`docs/adr/0012-matrix-entity-model.md`](../adr/0012-matrix-entity-model.md) — this doc's
  `AttributeKey` extension continues ADR-0012's attribute-unification decision.
- [`docs/features/0001-license-quick-buy.md`](./0001-license-quick-buy.md) — already derives
  `isReal` informally from `rating`; this doc promotes it to a real stored field.
- [`docs/features/0024-entity-trait-composition.md`](./archive/0024-entity-trait-composition.md) — continues this
  decomposition: every Entity type becomes an intersection of capability traits.
  [ADR-0026](../adr/0026-entity-types-are-pure-trait-intersections.md) lifts the schema-composition constraint
  above.
