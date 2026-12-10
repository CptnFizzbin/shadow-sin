# Card roots scan their children for layout regions and tier elements

**Status:** accepted; supersedes [ADR-0010](./0010-entity-card-composition.md) in part — its rejection of
child-scanning

## Decision

[ADR-0010](./0010-entity-card-composition.md) replaced ADR-0008's slot mechanism with tiered compound components, but
the card roots (`EntityCard`, `ItemCard`) still read their `children` through a slot manager to place them. We keep
that: a tier root may scan its children, so a typed card composes by passing elements as children and the root decides
where they render, in a fixed order, whatever order they were passed in.

What changed from ADR-0008 is what gets scanned. The root recognises only the components of its own tier and the tiers
beneath it — the `Layout` regions, plus the elements that tier's `Elements` object exposes. The list grows with the
tier's own elements, not with every Entity category, so it no longer has to fit every Entity. Reuse across tiers is
by name through those `Elements` objects, as ADR-0010 decided.

## Considered Options

- **Child-scanning limited to the tier's own regions and elements** ✅ — typed cards stay declarative, and the root
  keeps ownership of ordering and compact layouts, which need to know which regions exist.
- **Roots take every region and element as props.** Rejected: typed cards would pass JSX through many props, and the
  compact-layout and footer decisions would move into each typed card.
- **Roots render only `children` in the order given.** Rejected: ordering and the compact single-row layout would
  become each caller's job.

## Consequences

- A root's slot manager exposes a getter only for an element or region its root renders. A getter nothing reads is
  removed rather than kept as a placeholder.
- A tier above `ItemCard` gets its own slot manager extending the one below, the way `ItemCardSlotManager` extends
  `EntityCardSlotManager`.
