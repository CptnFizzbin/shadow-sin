# Each Item type sets a default Matrix presence

**Status:** implemented

**Supersedes:** in [ADR-0023](./0023-matrix-presence-on-the-entity.md), "Matrix is on by default" (one master list of
types that default to off), that `true` or `{}` gives a node filled entirely from the Entity, and the attribute order
under "Missing fields come from the Entity". The rest of ADR-0023
still stands.

ADR-0023 gave each Entity type only two defaults: a node, or none. Some gear doesn't fit either. A Firearm Accessory
is part of the gun it's fitted to, and a Credstick is a node with fixed, unusual stats and no wireless.

We give each Item type a default Matrix presence, which uses the same values an Entity's own `matrix` field can hold:
no node, sharing an ancestor's node, a node filled from the Item, or a node with some parts preset. An Item's own
`matrix` field sits on top of its type's preset parts, so changing one stat keeps the others. Each Matrix Attribute
now comes from the first of: the Entity's own attributes, the `matrix` field's attributes, the type's preset
attributes, the node's rating, and finally 1. An Entity kind other than Item still has one default: a node, or none.

## Consequences

- A preset part can only be overridden, not cleared: an Item whose type presets its antenna off stores `wireless: true`
  to switch it on.
