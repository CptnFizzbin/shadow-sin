import type { EntityWithAttack } from "#data/entities/traits/entityWithAttack.ts"
import type { EntityWithSkillLink } from "#data/entities/traits/entityWithSkillLink.ts"
import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { ItemData } from "./itemData.ts"
import type { CarryOnlyState, EquippableState } from "./itemState.ts"
import { ItemType } from "./itemType.ts"
import type { FirearmTypeKey } from "./weapons/firearms/firearmTypeKey.ts"

export enum FirearmAttachmentPoint {
  // Referenced only by stored Runner data (e.g. built-in smartgun systems in the fixture `.sin` files).
  // fallow-ignore-next-line unused-enum-member
  Internal = "Internal",
  Top = "Top",
  Under = "Under",
  Barrel = "Barrel",
}

export enum WeaponType {
  melee = "melee",
  thrown = "thrown",
  projectile = "projectile",
  firearm = "firearm",
  exotic = "exotic",
  other = "other",
}

/** The sub-type of a melee weapon, which determines the associated combat skill. */
export enum MeleeWeaponType {
  blade = "blade",
  club = "club",
}

export type WeaponData =
  & ItemTraits<EquippableState>
  & TypedAs<"itemType", ItemType.weapon>
  & TypedAs<"weaponType", WeaponType>
  & EntityWithAttack
  & EntityWithSkillLink

/** The fields only a Firearm has. */
type EntityWithFieldsForFirearm = {
  firemodes: string[]
  recoil: number
  attachmentPoints?: FirearmAttachmentPoint[]
  ammo: {
    size: number
    remaining: number
    type:
      | "break"
      | "clip"
      | "drum"
      | "muzzle"
      | "magazine"
      | "cylinder"
      | "belt"
  }
}

export type FirearmData =
  & ItemTraits<EquippableState>
  & TypedAs<"itemType", ItemType.weapon>
  & TypedAs<"weaponType", WeaponType.firearm>
  & TypedAs<"firearmType", FirearmTypeKey>
  & EntityWithAttack
  & EntityWithSkillLink
  & EntityWithFieldsForFirearm

/** The fields only a Melee Weapon has. */
type EntityWithFieldsForMeleeWeapon = {
  reach: number
}

export type MeleeWeaponData =
  & ItemTraits<EquippableState>
  & TypedAs<"itemType", ItemType.weapon>
  & TypedAs<"weaponType", WeaponType.melee>
  & Partial<TypedAs<"meleeType", MeleeWeaponType>>
  & EntityWithAttack
  & EntityWithSkillLink
  & EntityWithFieldsForMeleeWeapon

/** The fields only a Firearm Accessory has. */
type EntityWithFieldsForFirearmAccessory = {
  enabled?: boolean
  mountPoints: FirearmAttachmentPoint[]
  parentSlot?: FirearmAttachmentPoint
}

export type FirearmAccessoryData =
  & ItemTraits<CarryOnlyState>
  & TypedAs<"itemType", ItemType.firearmAccessory>
  & EntityWithFieldsForFirearmAccessory

export type AnyWeaponData =
  | FirearmData
  | MeleeWeaponData

export type WeaponDataFor<T extends WeaponType> = Extract<AnyWeaponData, { weaponType: T }>

export function isWeaponData(item: ItemData): item is WeaponData {
  return item.itemType === ItemType.weapon
}

export function isFirearmData(item: ItemData): item is FirearmData {
  return isWeaponData(item) && item.weaponType === WeaponType.firearm
}

export function isMeleeWeaponData(item: ItemData): item is MeleeWeaponData {
  return isWeaponData(item) && item.weaponType === WeaponType.melee
}
