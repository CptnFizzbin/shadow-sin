# The Builder bonds foci with BP, not Karma

**Status:** implemented

**Supersedes:** the Builder part of [#293](https://github.com/CptnFizzbin/shadow-sin/issues/293), which made bonding a
focus in the Builder a Karma spend. Bonding after creation is unchanged.

Bonding always cost Karma, in the Builder too. A BP Build has no Karma to spend during creation, so a starting
Awakened Runner couldn't begin play with a bonded focus. That contradicts both the rules and the glossary's "BP is
creation-only, Karma is post-creation". SR4A p.87 lets a starting character begin with foci already bonded: the
focus is bought with Gear nuyen, then bonding it costs BP equal to its Force.

In the Builder, `bonded` on a Focus is now a creation choice like any other. The BP total charges for every Bonded
Focus, under its own "Foci" line after Gear, and bonding writes nothing to the karma ledger. Unbonding in the Builder
refunds the BP, since it only undoes a creation choice. Only creating a new Runner counts as creation: in the Viewer,
and when restructuring an existing Runner, bonding still spends Karma and records a ledger entry.

## Considered Options

- **Keep bonding as a Karma spend and grant starting Karma to pay for it.** Rejected. It mixes the two economies, and
  the bond would cost Force × multiplier instead of the Force the creation rules charge.
- **Count bonding inside the Gear line.** Rejected. Bonding isn't bought with nuyen, so it shouldn't count against
  the Gear BP allowance.

## Consequences

- Foci still Bonded when creation ends stay Bonded, with no Karma ledger entry for them.
- The BP cost per point of Force is a Builder setting, alongside the other BP costs.
- The bonding UI picks the currency from the editor mode. The state layer trusts its caller: the BP bond action is
  applied whatever the mode.
- A BP summary line can relabel a section, so a section can have more than one line. Foci link to Gear, where they
  are bought.
- `bonded` stays one field; nothing records whether a bond was paid with BP or Karma. The Builder charges BP for
  every Bonded Focus it sees.
