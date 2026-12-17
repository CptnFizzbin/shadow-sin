# Gear UX Overhaul

> **Status:** In Progress
>
> **GitHub Issues / PRs:**
> - [#672 — 1/6 Item actions dialog](https://github.com/CptnFizzbin/shadow-sin/pull/672)
> - [#673 — 2/6 Gear page Available and Stashed tabs](https://github.com/CptnFizzbin/shadow-sin/pull/673)
> - [#674 — 3/6 Available gear on the other tabs](https://github.com/CptnFizzbin/shadow-sin/pull/674)
> - [#675 — 4/6 Attachment trees](https://github.com/CptnFizzbin/shadow-sin/pull/675)
> - [#676 — 5/6 Item details](https://github.com/CptnFizzbin/shadow-sin/pull/676)
> - [#677 — 6/6 Compact cards](https://github.com/CptnFizzbin/shadow-sin/pull/677)
> - [#390 — Unified per-item action menu; Equip becomes universal](https://github.com/CptnFizzbin/shadow-sin/issues/390)
>   — folded into this feature's action dialog
> - [#664 — Hide empty gear sections and expand all sections by default](https://github.com/CptnFizzbin/shadow-sin/pull/664)
>   — shipped
> - [#666 — Show every Item's Matrix presence on its details page](https://github.com/CptnFizzbin/shadow-sin/pull/666)
>   — shipped

An overhaul of how Players see and act on their Items during play; adding and editing Items is
left for a later feature. The Gear page is the Runner's complete inventory; the other runner tabs (Offense, Defense,
Vehicles, Drones, Licenses, Matrix) are prefiltered views of the Items the Runner has on hand.
Every Item gets one consistent set of actions wherever its card appears, Items nest to any depth,
and each Item's Matrix presence follows its type's default unless the Player changes it.

Problems this addresses, as of the current Gear page:

- **Weapons and armor miss the other tabs.** Offense and Defense list only Equipped weapons and
  armor, so a holstered spare pistol never appears where the Player attacks from.
- **Actions are scattered.** Edit, Remove, Equip, and Stash live in different places on the card,
  the details page, and the per-type form dialogs.
- **The details page shows less than the card.** For example, a firearm's card shows AP, firing
  mode, RC, and ammo, but its details page shows only DV and Skill.
- **Space is wasted.** Card stats sit in inconsistent positions, and desktop renders one
  stretched column.

## Resolved Questions

- **Priority:** play time. Adding and editing Items is out of scope for this feature.
- **Gear page tabs:** the Gear page gets tabs, laid out like the Skills page's Active / Knowledge
  / Languages tabs: **Available** (the default) and **Stashed**.
- **"Carried" stays** as the on-screen label for an Item that is Available but not Equipped, as in
  the carry-status picker shipped in #666.
- **Ordering:** within each Item type group, on the Gear page and in every view, Equipped Items
  come first.
- **Wide screens** lay cards out in multiple columns.
- **Nested Items in views:** views keep showing nested Items as they do today.
- **The Gear page is the complete inventory.** The other tabs are prefiltered views over the
  same Items, filtered to what is **Available**, not separate lists with their own card variants.
- **Three Item states**, matching `GLOSSARY.md`:
  - **Stashed:** left at the safehouse.
  - **Available:** carried or nearby, Equipped or not.
  - **Equipped:** in use in combat; its stats and Modifiers apply.
- **One action dialog per Item.** Every Item card has a menu button that opens a dialog listing
  everything the Player can do with that Item: Stash/Unstash, Equip/Unequip, Attack, Run, Edit,
  Sell, Delete, and so on. The dialog lists every action that applies to the Item, wherever the
  card is shown.
- **Attack and Run are also quick actions.** On the Offense tab, a weapon card has an Attack
  button on its left side; on the Matrix tab, a Program card has a Run button there. Both actions
  still appear in the action dialog on every page.
- **Items nest to any depth.** Attachments can have Attachments of their own, and the UI must
  render and act on the whole tree, not just one level.
- **Attachments inherit their parent's state.** Stashing or equipping an Item applies to its
  whole Attachment tree.
- **Each Item type has a default Matrix presence** (see
  [ADR-0024](../adr/0024-item-types-set-a-default-matrix-presence.md)): some are a node, some
  have none, some share their parent's, and some start with preset stats. The edit form of an
  Item that isn't an Attachment has a flag that disables its Matrix presence entirely.
- **Attachments share their parent's node, and a device whose antenna is off or removed is
  offline rather than node-less** (shipped in #666).
- **Sell** removes the Item and credits its sale price to the Runner's Nuyen. The sale price
  defaults to 50% of the cost and the Player can change it before confirming. Selling records no
  transaction history.
- **Selling Attachments:** the Sell action has a "Sell attachments" toggle, on by default. When it
  is on, the Item's whole Attachment tree is sold with it, each Attachment crediting 50% of its own
  cost. Fixed Attachments are always sold with their parent, whatever the toggle says. When the
  toggle is off, unfixed Attachments stay in the inventory as top-level Items, even when the sold
  Item was itself an Attachment.

## Open Questions

None remain; the design is ready for `/to-spec`.

## Constraints

- Stash and Equip interact through the gear reducer's existing bookkeeping (ADR-0006): stashing
  forces an Item unequipped and un-stashing restores its prior Equipped value.
- Items are stored flat with `parentId`/`childIds` links, so arbitrary nesting is a UI and
  selector concern, not a schema change.
- Dialogs are declared locally through `use*Dialog()` hooks (ADR-0004); the action dialog follows
  the same pattern rather than a global dialog registry.
- Card composition follows ADR-0010's tiered elements; the details page follows ADR-0009's
  compound slots.

## Domain Notes

- **Item**, **Attachment**, **Equipped**, **Stashed**, and **Available** are existing
  `GLOSSARY.md` terms and are used here with those meanings.
- **Containers** (an Item holding other Items that keep their own state, e.g. a backpack) were
  discussed and deferred; no term is introduced for them.

## Proposed Phases

Each phase is meant to be an independently shippable slice.

1. **Action dialog and states.** The menu button and action dialog on every card, including
   Attack, Run, and Sell; Attachments following their parent's state.
2. **Play-time Gear page.** Available and Stashed tabs, Equipped-first ordering within each type
   group, multi-column cards on wide screens, and page-level tools (Availability Test, License
   Check) moved into a toolbar.
3. **Prefiltered views.** Offense, Defense, Vehicles, Drones, Licenses, and Matrix render the
   shared cards over Available Items, Equipped first, with the Attack and Run quick actions.
4. **Nesting UI.** Render and act on Attachment trees of any depth on Gear page cards and the
   details page.
5. **Details page.** Show everything the card shows and more, with the actions in one place.
6. **Card density.** One consistent stat layout across Item types, plus a compact row variant for
   Items with few stats.

## Out of Scope

- Adding and editing Items: type-first Add Item, reclassifying "other" Items that are really
  weapons, and the compound edit dialog ADR-0009 deferred.
- Multi-select bulk actions ([#392](https://github.com/CptnFizzbin/shadow-sin/issues/392)).
- Changing how views show nested Items.
- Containers, an Item whose contents keep their own state.
- A nuyen transaction history or ledger for Sell.
- Folding Known Nodes into the Item store (see `0018-matrix-entities.md`).

## Related Features

- [`docs/features/0012-item-stashing.md`](./0012-item-stashing.md) — defines Stashed and the
  per-item action menu (#390) this feature builds on
- [`docs/features/0018-matrix-entities.md`](./0018-matrix-entities.md) — the eventual home of an
  Item's Matrix presence, loaded Programs, and running Programs
- [`docs/adr/0006-item-state-scope.md`](../adr/0006-item-state-scope.md) — Stash/Equip bookkeeping
- [`docs/adr/0009-item-details-page.md`](../adr/0009-item-details-page.md) — the details page and
  the deferred compound edit dialog
- [`docs/adr/0010-entity-card-composition.md`](../adr/0010-entity-card-composition.md) — card
  composition
