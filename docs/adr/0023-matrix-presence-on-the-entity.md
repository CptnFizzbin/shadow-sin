# An Entity's Matrix node is derived from its own `matrix` field

**Status:** implemented; superseded in part by [ADR-0024](./0024-item-types-set-a-default-matrix-presence.md), which
lists the parts that no longer hold

**Supersedes:** the "Matrix Entity referenced by id" storage decision in
[ADR-0020](./0020-matrix-entity-by-reference.md), and the `matrix: true` simplified-presence consequence of
[ADR-0012](./0012-matrix-entity-model.md). `matrix: true` still means a node worked out live from the Entity, as it did
there. ADR-0012's `AttributeKey` unification, its "Response/Signal resolve from the
host" rule, and these parts of ADR-0020 still stand: each copy of an Agent is a separate Item, an Agent's Loaded and
Running Programs and script go with it when it moves, and Known Nodes stay in `gameState.matrix`. ADR-0020's view of an
Agent as both a Program and a Matrix Entity does not: an Agent is a Program, like any other.

Matrix presence had three competing shapes: Known Nodes stored their stats under `matrix`, Items used a
`matrixDisabled` opt-out with their own default stats, and ADR-0020 planned a separate Matrix Entity kept in the store
and referenced by id. We replace all three with one field on the Entity,
`matrix?: boolean | "inherit" | Partial<MatrixNodeData>`.
The full Matrix node is never stored for an Entity. It is worked out on demand from the Entity and its `matrix` field,
so the node can't drift from the Entity that owns it.

## Decision

- **`false`** means the Entity's Matrix features were removed: it has no node. **`true`** gives the Entity a node
  of its own filled entirely from the Entity, which is how a type that defaults to off is switched on; `{}` means the
  same. **An object** gives the Entity a node and holds only the fields that differ from what the Entity already says.
  **`"inherit"`** means the Entity uses the node of its nearest ancestor that has one, and stores nothing of its own.
  **`undefined`** means the Entity's type default.
- **Matrix is on by default.** One master list names the types that default to off, such as Spells, Qualities,
  Programs and Magical gear. The Player can still switch any of them on in the Entity's settings.
- **An attached Item whose type has a node by default defaults to inheriting.** If no ancestor has a node, the Entity
  has none.
- **The wireless antenna lives on the node.** The `matrix` field's `wireless` is `true` when the node is reachable
  wirelessly, `false` while its antenna is switched off, and `"removed"` once the antenna has been taken out for good;
  unset counts as `true`. An Item has no wireless switch of its own, and an Entity that inherits shares its ancestor's
  antenna.
- **Missing fields come from the Entity.** Its name, source and rating fill whatever the `matrix` field leaves out.
  Each Matrix Attribute is taken from the first of these that has a value: the Entity's own attributes, the `matrix`
  field's attributes, the node's rating (the `matrix` field's, else the Entity's), and finally 1.
- **Game Effects are not copied.** A node carries only the effects in its own `matrix` field. The Entity's effects
  already apply through the Entity, so copying them would count them twice.
- **Every node has an id.** A Known Node keeps its own uuid. Any other Entity's node, such as an Item's, has the id
  `<entity id>:matrix`, which is derived and never stored.
- **A MatrixNode can't have a node of its own.**
- **Absence is `null`.** Asking for an Entity's node returns the full `MatrixNodeData`, or `null` when there is none.

## Considered Options

- **A separate Matrix Entity referenced by id (ADR-0020)**: rejected. It stores a second copy of each device's Matrix
  side, and that copy has to be created, moved and deleted alongside its Item. Embedding a partial and deriving the
  rest keeps one source of truth.
- **A boolean presence flag plus stats in the Entity's own `attributes`**: rejected. It has no place for node-only
  fields such as Node Type, and it can't express "share my parent's node".
- **Keeping an Item's own wireless switch, with the node following it unless overridden**: rejected. Two places could
  disagree about whether the device is reachable, and an Entity with no node would still carry a switch that does
  nothing.
- **A stored uuid on every Item's node**: rejected. A derived id needs no migration or sync, and its form tells an
  Item's node apart from a Known Node.

## Consequences

- Persisted Items and Known Nodes need migrations onto the new field. Item device stats, the `matrixDisabled` opt-out
  and an Item's wireless switch fold into `matrix`.
- An Item's node is not a key in the Runner's entity store. Anything that points at a node by id, such as a running
  Program, has to resolve that id rather than look it up directly. Feature
  [0018](../features/0018-matrix-entities.md)'s plan to load Programs as attachment children of a stored Matrix Entity
  needs redesigning against derived ids, including how an Agent keeps the Programs Loaded on it.
