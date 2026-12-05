# Entity Trait Composition

> **Status:** In Progress
>
> **GitHub Issues / PRs:**
> - No spec Issues; the work ships as a stack of PRs, one per stage under "Rollout" below.
>
> Every stage under "Rollout" is done. Left before this is Implemented: code that accepts any Entity still
> takes `EntityData` (see "Constraints"), and most traits have a schema but no guard (see "Open Questions").

Every Entity type is rebuilt as a pure intersection of small, named **traits**, one per capability (identity, text,
source, effects, Rating, damage, attributes, gear, ...). This continues
[`0015-entity-interface-decomposition.md`](./0015-entity-interface-decomposition.md), which introduced the first
capability interfaces (`EntityWithAttrs`, `EntityWithDamage`, `EntityWithItems`) but left most types extending a flat
`EntityData` or redeclaring its fields by hand.

Today the Entity types disagree with each other: five kinds don't extend `EntityData` at all, `rating` sits on every
Entity whether or not it means anything, the same field name (`damage`, `type`) means different things on different
types, and Force is stored as a second Rating. Composing every type from the same traits makes each capability exist
exactly once, so code written against a trait (a selector, a guard, a form section) works on every type that has it.

The decision that concrete types are trait intersections, each trait with its own Zod schema, is recorded in [ADR-0026](../adr/0026-entity-types-are-pure-trait-intersections.md).

## Open Questions

- [x] **Force** — stored as the Entity's Rating (`EntityWithRating`), not a separate field. Spirits, Sprites and
      Foci display it as "Force".
- [x] **Collection names shared across kinds** — renamed, with migrations, so no field name means two things: a
      Spirit's Critter Powers are `critterPowers`, a Runner's Adept Powers are `adeptPowers`, and a Contact's flat
      skill list is `contactSkills` (a Runner's grouped skill set keeps `skills`).
- [x] **Critter Powers are copies** — a Spirit's chosen Critter Power is filled in from the critter-power
      catalogue when it's added, and keeps that copy; later catalogue changes don't reach it. A Spirit's base
      powers stay names looked up in the catalogue, since they come with its spirit type rather than being chosen.
- [x] **Contacts and Critter Powers** — both become Entity kinds (`EntityKind.contact`, `EntityKind.critterPower`).
      A Spirit's optional powers become a collection of Critter Power Entities instead of a list of names.
- [x] **Rating on Items** — every Item keeps an *optional* Rating; Program, Software, Focus and Agent require one.
      Every other Entity opts in to a Rating explicitly, required or optional per type.
- [x] **Derived Device fields** — `dataProcessing` and `programSlots` are derived, so they are dropped from stored
      data.
- [x] **Sprite subtype** — Sprites get a `spriteType` discriminant, matching a Spirit's `spiritType`. It is an
      optional free-text `string`: no fixed list of sprite types and no backfilled default. A fixed list can come
      later.
- [x] **Ammo direction** — a Firearm's `ammo { size, remaining, type }` counts down and keeps its own shape; it does
      not become a `UsageTrack`. `UsageTrack` covers Item charges and Spirit/Sprite services only.
- [x] **Schema composition** — accepted: each trait gets its own Zod schema and guard, and concrete schemas are
      composed from them (for guards, see "Guards for every trait"). This lifts `0015`'s ban on a codebase-wide schema-composition pattern; see
      [ADR-0026](../adr/0026-entity-types-are-pure-trait-intersections.md).
- [ ] **Guards for every trait** — ADR-0026 gives each trait a guard, but guards exist only for the traits code detects
      at runtime, and stage 9 adds none, so no guard ships unused. Add the rest, or write an ADR
      superseding ADR-0026's "one guard per trait" so a guard is added only where code checks for the trait at runtime.
- [x] **Trait naming** — every trait is named `EntityWith*`, apart from the generic building blocks (`EntityOf`,
      `TypedAs`, `CollectionOf`) and `Credential`. Fields that only one type has go in that type's
      `EntityWithFieldsFor<Type>` trait. Kept standalone even though few types use them: the traits that already
      have guards (`EntityWithQualities`, `EntityWithSkills`, `EntityWithBiology`), plus `EntityWithEdge` and
      `EntityWithInitiative`, split out so Spirits, Sprites and drones can take them later.
- [x] **Runner storage fields** — `RunnerData` declares `_meta_` and `_data_` on its own type. They are ShadowSIN
      app state, not game data, so there is no `EntityWithStorage` trait; ADR-0026 names this as its one exception.
- [x] **Commlink vs Device** — model and operating system only apply to Commlinks. Device splits on `deviceType`
      into `CommlinkData` (with `model?` and `operatingSystem?`) and `DeviceData` (`deviceType: "other"`, with
      `customDeviceType?`). A Vehicle's `model` is its own field.
- [x] **Type shape** — concrete Entity types are `type` aliases intersecting traits, not empty
      `interface … extends`. The only per-type content is the traits' type arguments; the union of every Entity type
      is across kinds (`AnyEntity`).

## Constraints

- Every change to stored data is a new, additive migration; existing migration files are never edited (see
  `src/data/migrations/AGENTS.md`).
- Stages that change no stored shape are type-only and must leave persisted Runners loading unchanged.
- A trait holds fields that mean the same thing on every type that has it. A field name that means different things
  on different types is renamed on all but one (see "Field clashes").
- Spirit attributes stay derived from Force and spirit type, never stored — the "derive, don't snapshot" rule from
  [`0015`](./0015-entity-interface-decomposition.md) and [ADR-0023](../adr/0023-matrix-presence-on-the-entity.md).
- `EntityWithItems` stays single-parent, as `0015` decided.
- `EntityData` stops being the base of every Entity. Code that accepts any Entity — entity scopes and stacks, Matrix
  presence defaults — takes `AnyEntity` or the traits it reads instead.
- Concrete Zod schemas are composed from per-trait schemas
  ([ADR-0026](../adr/0026-entity-types-are-pure-trait-intersections.md)); stage 9 makes that change across the
  codebase, so stages 2–8 change types and migrations, not schema structure.
- A concrete schema may narrow a trait's field — a required `name`, a Spirit's Force range — by redeclaring it after
  spreading the trait's schema. It never loosens one, and it always spreads the trait first, so its list of trait
  schemas still mirrors its type. Where two traits share a field (a `Credential`'s `rating` and an Item's optional
  Rating), the narrower trait is spread last.

## Domain Notes

- **Entity** (`GLOSSARY.md`) — Contacts and Critter Powers join the Entity kinds.
- **Force** (`GLOSSARY.md`) — new entry: the name a Spirit's, Sprite's or Focus's Rating is shown under. There is no
  separate Force value.
- **Critter Power** (`GLOSSARY.md`) — new entry: an innate ability of a Spirit or other paranormal being.
- **Sprite** (`GLOSSARY.md`) — gains a sprite type, like a Spirit's spirit type; its strength is its Force.
- **Trait** — a code-level term for one capability an Entity type is built from. Not a domain term, so not in
  `GLOSSARY.md`, and unrelated to a **Quality**.

## Field clashes

Each clash below gets fixed in the stage listed under "Rollout". "Migrated" names the types whose stored data
changes.

| Clash | Today | Fix | Migrated |
|---|---|---|---|
| `damage` means three things | `EntityWithDamage` (damage track boxes), `ArmorData.damage { ballistic, impact }` (armor degradation), `SpellData.damage` (Physical or Stun) | Keep `damage` for the damage-track trait. Rename Armor's to `armorDamage` and Spell's to `damageType`. | Armor, Spell |
| `type` means three things | `QualityData.type` (positive or negative), `SpellData.type` (Physical or Mana), `PowerData.type` (duplicates `kind` on Adept Power) | Rename to `polarity` and `spellType`; drop `PowerData.type` in favour of `kind`. | Quality, Spell, Adept Power |
| Force is a second Rating | `SpiritData.force`, `SpriteData.force`, `FocusData.force`, while the glossary calls a Spirit's Force its Rating | Store as `rating` via `EntityWithRating`; the UI labels it Force. | Spirit, Sprite, Focus |
| One usage track, three shapes | Item charges `{ max, used, label? }`, Spirit/Sprite services `{ max, used }`, Firearm ammo `{ size, remaining }` | One `UsageTrack` value type for charges and services. Ammo counts down and keeps its own shape. | None |
| Five kinds don't extend `EntityData` | Spirit, Sprite, Spell, Complex Form and Quality redeclare `id` and `name`; Spirit has no description, source or effects; Sprite's source is an inline `{ book, page }`; `id` is a `string` on some and a `UUID` on others | Compose from `EntityOf` plus the identity traits. | None (new fields are optional) |
| Rating is on every Entity | `EntityData.rating?` appears where it means nothing | Opt in through `EntityWithRating`, required or `Partial` per type. | None |
| Damage tracks aren't typed | `EntityWithDamage` is a string-keyed record; `RunnerData` restates its three keys; a Vehicle's `damage` is optional | `EntityWithDamage<T>` over the tracks the type has; backfill Vehicle `damage` (`0015` slice 3). | Vehicle |
| Commlink fields sit on every Device | `deviceModel`/`deviceOS` only apply to Commlinks; `customDeviceType` only to `"other"` | Split Device on `deviceType`. | Device |

Smaller inconsistencies, fixed in the same stages:

- Two different types are both called `CritterPowerData`: a catalogue record under magic, and a power subtype under
  powers. The Critter Power Entity kind replaces both.
- Binding flags differ: `bound` is required on Spirits and optional on Sprites, `bonded` is optional on Foci.
  Spirits and Sprites share `bound?` through `EntityWithServices`; a Focus keeps `bonded?`, since Bonding is a
  different act.
- Adept Power has both `kind` and `type: "adeptPower"`.
- Matrix Node declares `matrix?: never` to rule the field out; once traits are opt-in it simply doesn't include
  `EntityWithMatrix`.
- Three schemas are misspelt `…Schmea` (`EntityWithAttrsSchmea`, `EntityWithItemsSchmea`, `EntityWithSkillsSchmea`).
- The per-type lists of allowed Item States aren't tied to the type's own state field, so the two can drift apart.

## Rough Interface Sketches

_Type shapes only._

### Trait catalogue

| Trait | Fields | Used by / note |
|---|---|---|
| `EntityOf<K>` | `kind: K; id: UUID; name: string` | Every Entity. The identity core of today's `EntityData`. |
| `TypedAs<F, V>` | `[key in F]: V` | Any second-level discriminant (`itemType`, `weaponType`, `spiritType`, `nodeType`, `focusType`, ...). |
| `CollectionOf<F, T>` | `[key in F]: T[]` | Runner's lists, a Spirit's Critter Powers, a Contact's skills and favours. |
| `EntityWithText` | `description?; notes?` | Runner requires `notes`. |
| `EntityWithSource` | `source?: SourceData` | |
| `EntityWithEffects` | `effects?: GameEffectData[]` | |
| `EntityWithRating` | `rating: number` | `Partial<>` where optional. Also holds Force. |
| `Credential` | `isReal: boolean; rating?: number` | SIN and Licence (from `0015`). |
| `EntityWithAttrs` | `attributes: Partial<Record<AttributeKey, number>>` | Runner, Vehicle, Agent, Matrix Node. |
| `EntityWithDamage<T>` | `damage: EntityDamage<T>` | Generic over the damage tracks the type has. |
| `EntityWithMatrix` | `matrix?: EntityMatrixPresence` | Matrix Node leaves it out. |
| `EntityWithWireless` | `wireless?: MatrixWireless` | A Matrix Node's antenna. |
| `EntityWithItems` | `items { parentId; childIds }; fixed?` | Items and Runner. |
| `EntityWithPrice` | `cost?; availability?` | |
| `EntityWithLicense` | `licenseId?` | |
| `EntityWithQuantity` | `quantity?` | |
| `EntityWithCharges` | `charges?: UsageTrack` | `UsageTrack = { max; used; label? }`. |
| `EntityWithState<S>` | `state?: S` | `S` is the Item States the type allows. |
| `EntityWithAttack` | `dmg; dmgType?; ap?` | Weapons. |
| `EntityWithSkillLink` | `skill; attribute?` | Weapons. |
| `EntityWithServices` | `services: UsageTrack; bound?` | Spirit and Sprite. |
| `EntityWithQualities` | `qualities: QualityData[]` | Kept standalone for its guard. |
| `EntityWithSkills` | `skills { activeSkills; skillGroups; knowledgeSkills; languageSkills }` | Kept standalone for its guard. |
| `EntityWithBiology` | `biology { metatype; awakening; gender; age; weight; height }` | Not tied to the Runner kind. |
| `EntityWithEdge` | `edge { current }` | Runner now; Spirits, Sprites and drones later. |
| `EntityWithInitiative` | `initiative { passesCompleted; rolledResults?; goingFirst?; extraPasses? }` | As above. |

Per-type traits (`EntityWithFieldsFor<Type>`) hold the fields only one type has:

| Trait | Fields |
|---|---|
| `…ForRunner` | `profile; lifestyle; karma; reputation; nuyen; tradition; initiateGrade; submersionGrade; gameState { matrix }` |
| `…ForContact` | `connection; loyalty; role?` |
| `…ForKnownNode` | `accessLevel` |
| `…ForFirearm` | `ammo; firemodes; recoil; attachmentPoints?` |
| `…ForFirearmAccessory` | `enabled?; mountPoints; parentSlot?` |
| `…ForMeleeWeapon` | `reach` |
| `…ForArmor` | `ballistic; impact; isModifier?; armorDamage?` |
| `…ForImplant` | `essenceCost; grade?; location?; capacity?; capacityCost?` |
| `…ForCredstick` | `balance` |
| `…ForVehicle` | `accel; speed; seats?; model?` |
| `…ForCommlink` | `model?; operatingSystem?` |
| `…ForDevice` | `customDeviceType?` |
| `…ForDrug` | `duration?; crash?; effectDescription?` |
| `…ForFocus` | `bonded?; spellCategory?; spiritType?` |
| `…ForSpell` | `sustained?; sustainedOn?; sustainedBy?; drain; range; duration; damageType; dealsDamage; threshold?; voluntaryTargetsOnly` |
| `…ForCritterPower` | `rollType?; spiritPool?; targetPool?` |
| `…ForAdeptPower` | `costPerRating` |
| `…ForQuality` | `bpValue?; incompatibleWith?` |

### Target types

```ts
type EntityOf<K extends EntityKind> = { kind: K; id: UUID; name: string }
type TypedAs<F extends string, V> = { [key in F]: V }
type CollectionOf<F extends string, T> = { [key in F]: T[] }
type EntityWithState<S extends ItemState> = { state?: S }
type EntityWithDamage<T extends DamageTrackKey = DamageTrackKey> = { damage: EntityDamage<T> }

type ItemTraits<S extends ItemState> =
  & EntityOf<EntityKind.item> & EntityWithText & EntityWithSource & EntityWithEffects & EntityWithMatrix
  & EntityWithItems & EntityWithPrice & EntityWithLicense & EntityWithQuantity & EntityWithCharges
  & EntityWithState<S> & Partial<EntityWithRating>

type RunnerData =
  & EntityOf<EntityKind.runner> & EntityWithText & EntityWithEffects & EntityWithMatrix & EntityWithAttrs
  & EntityWithDamage<DamageTrackKey> & EntityWithItems & EntityWithQualities & EntityWithSkills
  & EntityWithBiology & EntityWithFieldsForRunner & EntityWithEdge & EntityWithInitiative
  & CollectionOf<"spells", SpellData> & CollectionOf<"spirits", SpiritData> & CollectionOf<"sprites", SpriteData>
  & CollectionOf<"complexForms", ComplexFormData> & CollectionOf<"adeptPowers", AdeptPowerData>
  & CollectionOf<"contacts", ContactData> & CollectionOf<"extendedTests", ExtendedTestEntry>
  & { _meta_: RunnerMeta; _data_: { featureFlags: FeatureFlagsData; items: ItemCatalog } }

// Items
type ArmorData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.armor> & EntityWithFieldsForArmor
type WeaponData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.weapon>
  & TypedAs<"weaponType", WeaponType> & EntityWithAttack & EntityWithSkillLink
type MeleeWeaponData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.weapon>
  & TypedAs<"weaponType", WeaponType.melee> & Partial<TypedAs<"meleeType", MeleeWeaponType>>
  & EntityWithAttack & EntityWithSkillLink & EntityWithFieldsForMeleeWeapon
type FirearmData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.weapon>
  & TypedAs<"weaponType", WeaponType.firearm> & TypedAs<"firearmType", FirearmTypeKey>
  & EntityWithAttack & EntityWithSkillLink & EntityWithFieldsForFirearm
type FirearmAccessoryData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.firearmAccessory>
  & EntityWithFieldsForFirearmAccessory
type VehicleData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.vehicle>
  & TypedAs<"vehicleCategory", VehicleCategory> & TypedAs<"vehicleType", string>
  & EntityWithAttrs & EntityWithDamage<DamageTrackKey.physical> & EntityWithFieldsForVehicle
type CommlinkData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.device>
  & TypedAs<"deviceType", "commlink"> & EntityWithFieldsForCommlink
type DeviceData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.device>
  & Partial<TypedAs<"deviceType", "other">> & EntityWithFieldsForDevice
type ImplantData = ItemTraits<ImplantableState> & TypedAs<"itemType", ItemType.implant>
  & Partial<TypedAs<"implantType", ImplantType>> & EntityWithFieldsForImplant
type DrugData = ItemTraits<ConsumableState> & TypedAs<"itemType", ItemType.consumable>
  & TypedAs<"consumableType", ConsumableType.drug> & EntityWithFieldsForDrug
type CredstickData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.credstick>
  & TypedAs<"credstickType", CredstickType> & EntityWithFieldsForCredstick
type SinData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.sin> & Credential
type LicenseData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.license> & Credential
type FocusData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.magical>
  & TypedAs<"magicalType", MagicalType.focus> & TypedAs<"focusType", FocusType>
  & EntityWithRating & EntityWithFieldsForFocus
type ProgramData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.program>
  & TypedAs<"programType", ProgramType> & EntityWithRating
type AgentData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.program>
  & TypedAs<"programType", ProgramType.agent> & EntityWithRating & EntityWithAttrs
  & EntityWithDamage<DamageTrackKey.matrix>
type SoftwareData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.software> & EntityWithRating
type OtherItemData = ItemTraits<EquippableState> & TypedAs<"itemType", ItemType.other>

// Magic and Resonance
type SpiritData = EntityOf<EntityKind.spirit> & TypedAs<"spiritType", SpiritType> & EntityWithText
  & EntityWithSource & EntityWithRating & EntityWithServices
  & EntityWithDamage<DamageTrackKey.physical | DamageTrackKey.stun> & CollectionOf<"critterPowers", CritterPowerData>
type SpriteData = EntityOf<EntityKind.sprite> & Partial<TypedAs<"spriteType", string>> & EntityWithText
  & EntityWithSource & EntityWithRating & EntityWithServices & EntityWithDamage<DamageTrackKey.matrix>
type SpellData = EntityOf<EntityKind.spell> & TypedAs<"spellType", SpellType> & TypedAs<"category", SpellCategory>
  & EntityWithText & EntityWithSource & EntityWithEffects & EntityWithFieldsForSpell
type ComplexFormData = EntityOf<EntityKind.complexForm> & EntityWithText & EntityWithSource & EntityWithEffects
  & EntityWithRating
type AdeptPowerData = EntityOf<EntityKind.adeptPower> & EntityWithText & EntityWithSource & EntityWithEffects
  & EntityWithRating & EntityWithFieldsForAdeptPower
type CritterPowerData = EntityOf<EntityKind.critterPower> & EntityWithText & EntityWithSource
  & EntityWithEffects & EntityWithFieldsForCritterPower

// Everything else
type QualityData = EntityOf<EntityKind.quality> & TypedAs<"polarity", QualityPolarity> & EntityWithText
  & EntityWithSource & EntityWithEffects & Partial<EntityWithRating> & EntityWithFieldsForQuality
type MatrixNodeData = EntityOf<EntityKind.matrixNode> & TypedAs<"nodeType", NodeType> & EntityWithText
  & EntityWithSource & EntityWithEffects & Partial<EntityWithRating> & EntityWithAttrs & EntityWithWireless
type KnownNode = MatrixNodeData & EntityWithFieldsForKnownNode
type ContactData = EntityOf<EntityKind.contact> & EntityWithText & EntityWithFieldsForContact
  & CollectionOf<"contactSkills", ContactSkillData> & CollectionOf<"favours", FavourData>
```

## Rollout

Each stage is one PR, stacked on the one before it.

| # | Stage | Scope | Gate |
|---|---|---|---|
| 1 | docs | This feature doc, [ADR-0026](../adr/0026-entity-types-are-pure-trait-intersections.md) and the `GLOSSARY.md` terms. | |
| 2 | foundation | Type-only: the generic, identity, stat, gear and combat traits and `ItemTraits<S>` under `src/data/entities/traits/`; Rating becomes opt-in; recompose the types whose stored shape doesn't change; check each type's allowed Item States against `EntityWithState<S>`. | |
| 3 | damage-and-type-renames | Migrations: Armor `damage` → `armorDamage`; Spell `damage` → `damageType` and `type` → `spellType`; Quality `type` → `polarity`; drop Adept Power's `type`. | |
| 4 | force-and-usage-track | Migrations: `force` → `rating`; one `UsageTrack` for charges and services; backfill Vehicle `damage`. | |
| 5 | device-and-sprite | Migrations: split Commlink from Device, rename its fields, drop the derived fields. Types: add the optional `spriteType`. | |
| 6 | recompose-magic-kinds | Rebuild Spirit, Sprite, Spell and Quality on `EntityOf` and the identity traits. | |
| 7 | new-entity-kinds | Add the Contact and Critter Power kinds; migrate Contacts and Spirit powers; rename `powers` to `adeptPowers` and a Contact's `skills` to `contactSkills`; make sure Contacts arriving through a Data Packet or a GM import get a `kind`. | |
| 8 | runner-split | Edge, Initiative, Biology, the Runner-only fields and the collections on `RunnerData`; a guard per new trait. | |
| 9 | schemas-and-guards | One Zod schema per trait, and a guard where code detects the trait at runtime (see "Guards for every trait"); concrete schemas composed from them; fix the `Schmea` misspellings. | |

## Out of Scope

- New capabilities for the Entities that gain shared traits — giving Spirits, Sprites or drones Edge or Initiative
  is enabled by the split, not done by it.
- Changing what any field means in play; every stage keeps behaviour and only moves or renames data.
- The UI of the new Entity kinds beyond keeping today's Contact and Spirit power screens working.
- Adding a Zod schema to an Entity type that has none. Stage 9 composes the schemas that exist from trait schemas;
  the other types stay validated by their TypeScript type alone.
- Program "loaded"/"running" states, still owned by
  [`0014-matrix-interactions.md`](./0014-matrix-interactions.md).

## Related Features

- [`0015-entity-interface-decomposition.md`](./0015-entity-interface-decomposition.md) — the first capability
  interfaces; this doc finishes the decomposition, and ADR-0026 lifts its schema-composition ban.
- [`0023-item-charges.md`](./0023-item-charges.md) — Item charges, which become a `UsageTrack`.
- [`0021-item-states.md`](./0021-item-states.md) — the allowed Item States that `EntityWithState<S>` takes.
- [`0004-contact-legwork-rolls.md`](./0004-contact-legwork-rolls.md) — Contacts, which become an Entity kind.
- [ADR-0026](../adr/0026-entity-types-are-pure-trait-intersections.md) — the decision this doc implements.
- [ADR-0023](../adr/0023-matrix-presence-on-the-entity.md) — the `matrix` field `EntityWithMatrix` carries.
