# Item Charges

> **Status:** In Progress
>
> **GitHub Issues / PRs:**
> <!-- No Issue: the design was agreed with the maintainer directly. -->
> - #782 — first implementation

An Item can carry **Charges**: a small track of how many uses it has before it needs refilling. A
Player sets the maximum (and optionally what one charge is called, such as "Boosts" or "Doses") in
the item edit dialog. During play they spend and refill charges straight from the Item's card or its
details view, the same way they mark damage on a Vehicle.

Without Charges, a Player can only stack Items with `quantity` (one Item per unit) or note uses in
free text. Firearm ammo is the only built-in remaining/maximum count, and it can't be edited during
play.

## Resolved Questions

- **Which Items can have Charges?** Any Item, whatever its type. Charges are optional, and most
  Items have none.
- **How are Charges shown?** As a row of boxes, one per charge, ticked off as charges are spent,
  like a damage track. Past a dozen boxes the row gets unwieldy, so a larger maximum shows as a
  remaining/maximum counter with spend and refill buttons.
- **What are they called on screen?** A Player can give the track a label ("Boosts", "Doses").
  Without one it reads "Charges".
- **Does firearm ammo become Charges?** No. Ammo keeps its own shape and stays firearm-only, and
  `docs/features/archive/0013-entity-card-migration.md` explains why it isn't a shared track. A
  firearm can still have Charges for something else. Folding ammo into Charges would need its own
  ADR.
- **What is stored?** The maximum and the number of charges used. Storing used rather than
  remaining matches the damage track, so a fresh track with any maximum starts full.

## Open Questions

- [ ] Should a Consumable's Consume action spend a charge instead of a unit of quantity when it has
  Charges?
- [ ] Should refilling cost nuyen (e.g. buying another NO2 canister)?

## Constraints

- Every write goes through a dispatched action and the item reducers (`src/state/AGENTS.md`).
- The used count stays between zero and the maximum. Lowering the maximum below the used count
  leaves the track fully spent.
- A new `RunnerData` field needs a migration (`src/data/migrations/AGENTS.md`).

## Domain Notes

- **Charges** is a new GLOSSARY term. It isn't **Quantity** (how many of an Item the Runner owns)
  and it isn't a **Consumable** (an Item used up whole, one unit at a time, to take effect).

## Rough Interface Sketches

```ts
// Shared with Spirit and Sprite services (see archive/0024-entity-trait-composition.md)
type UsageTrack = {
  max: number
  used: number
  label?: string
}

type EntityWithCharges = {
  charges?: UsageTrack
}
```

## Out of Scope

- Charges that refill automatically (per scene, per day, ...)
- Game Effects that depend on how many charges remain
- Migrating firearm ammo onto Charges

## Related Features

- [`docs/features/0021-item-states.md`](./0021-item-states.md) — Consumables and their Consume action
- [`docs/features/archive/0013-entity-card-migration.md`](./archive/0013-entity-card-migration.md) — why
  firearm ammo isn't a shared track
