import { createFieldMap, formOptions } from "@tanstack/form-core"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { FirearmData, MeleeWeaponData, WeaponData, MeleeWeaponType } from "#data/items/weaponData.ts"
import { FirearmAttachmentPoint, WeaponType } from "#data/items/weaponData.ts"
import { FirearmTypeKey } from "#data/items/weapons/firearms/firearmTypeKey.ts"
import { SkillKey } from "#data/skills/skillKey.ts"
import type { GearSubmitMeta } from "#forms/items/gearSubmitMeta.ts"
import { useItemForm } from "#forms/items/useItemForm.tsx"

interface WeaponFormOptions {
  weapon?: WeaponData
  weaponType?: WeaponType
  parentId?: UUID
  onSubmit: (weapon: WeaponData, meta: GearSubmitMeta) => void
}

// Unified form state that accommodates all weapon subtypes so a single form
// can handle melee, firearms, thrown, and projectile weapons.
const defaultFormValues = {
  kind: EntityKind.item as const,
  id: NullUuid,
  itemType: ItemType.weapon,
  name: "",
  weaponType: WeaponType.firearm,
  dmg: "",
  dmgType: "physical" as "physical" | "stun" | "custom",
  dmgValue: 0,
  ap: 0,
  skill: SkillKey.automatics as SkillKey,
  attribute: AttributeKey.agility as AttributeKey | "",
  cost: 0,
  description: "",
  state: ItemState.available as ItemState,
  matrix: undefined as ItemData["matrix"],
  charges: undefined as ItemData["charges"],
  availability: {
    rating: 0,
    restricted: false,
    forbidden: false,
  },
  source: {
    book: "",
    page: 0,
  },
  items: { parentId: null, childIds: [] } as WeaponData["items"],
  quantity: 1,
  rating: undefined as number | undefined,

  // MeleeWeaponData-specific
  reach: 0,
  meleeType: undefined as MeleeWeaponType | undefined,

  // FirearmData-specific
  firearmType: FirearmTypeKey.assaultRifle,
  firemodes: ["SA", "B", "FA"],
  attachmentPoints: [
    FirearmAttachmentPoint.Top,
    FirearmAttachmentPoint.Barrel,
    FirearmAttachmentPoint.Under,
  ],
  recoil: 0,
  ammo: {
    size: 0,
    remaining: 0,
    type: "clip",
  },
}

type WeaponFormState = typeof defaultFormValues

export const weaponFieldMap = createFieldMap(defaultFormValues)

export const weaponFormOpts = formOptions({
  defaultValues: defaultFormValues,
})

/**
 * Converts the unified weapon form state to the appropriate typed WeaponData subtype.
 * Optional fields (ap, skill, attribute) are omitted when empty/zero to keep the
 * stored data clean. Type-specific fields (reach, firemodes, etc.) are only included
 * when the weaponType matches.
 */
function toWeaponData(values: WeaponFormState): WeaponData {
  const base = {
    kind: EntityKind.item as const,
    id: values.id,
    itemType: ItemType.weapon as typeof ItemType.weapon,
    name: values.name,
    weaponType: values.weaponType,
    dmg: values.dmgType === "custom" ? values.dmg : String(values.dmgValue),
    dmgType: values.dmgType,
    state: values.state,
    ...(values.matrix !== undefined && { matrix: values.matrix }),
    ...(values.charges !== undefined && { charges: values.charges }),
    ...(values.ap !== 0 && { ap: values.ap }),
    skill: values.skill as SkillKey,
    ...(values.attribute && { attribute: values.attribute as WeaponData["attribute"] }),
    cost: values.cost,
    description: values.description,
    availability: values.availability,
    source: values.source,
    items: values.items,
    quantity: values.quantity,
    ...(values.rating !== undefined && { rating: values.rating }),
  }

  if (values.weaponType === WeaponType.firearm) {
    return {
      ...base,
      weaponType: WeaponType.firearm,
      firearmType: values.firearmType,
      firemodes: values.firemodes,
      attachmentPoints: values.attachmentPoints as FirearmAttachmentPoint[],
      recoil: values.recoil,
      ammo: {
        size: values.ammo.size,
        remaining: values.ammo.remaining,
        type: values.ammo.type as FirearmData["ammo"]["type"],
      },
    } as FirearmData
  }

  if (values.weaponType === WeaponType.melee) {
    return {
      ...base,
      weaponType: WeaponType.melee,
      reach: values.reach,
      ...(values.meleeType !== undefined && { meleeType: values.meleeType }),
    } as MeleeWeaponData
  }

  return base as WeaponData
}

function weaponToFormState(weapon: WeaponData): WeaponFormState {
  const firearmWeapon = weapon.weaponType === WeaponType.firearm ? (weapon as FirearmData) : undefined
  const meleeWeapon = weapon.weaponType === WeaponType.melee ? (weapon as MeleeWeaponData) : undefined

  return {
    ...defaultFormValues,
    id: weapon.id,
    name: weapon.name,
    weaponType: weapon.weaponType,
    dmg: weapon.dmgType === "custom" ? weapon.dmg : "",
    dmgType: weapon.dmgType ?? "physical",
    dmgValue: weapon.dmgType !== "custom" ? (Number.parseInt(weapon.dmg, 10) || 0) : 0,
    ap: weapon.ap ?? 0,
    skill: weapon.skill,
    attribute: weapon.attribute ?? (weapon.weaponType === WeaponType.firearm ? AttributeKey.agility : ""),
    cost: weapon.cost ?? 0,
    description: weapon.description ?? "",
    state: weapon.state ?? ItemState.available,
    matrix: weapon.matrix,
    charges: weapon.charges,
    availability: {
      rating: weapon.availability?.rating ?? 0,
      restricted: weapon.availability?.restricted ?? false,
      forbidden: weapon.availability?.forbidden ?? false,
    },
    source: {
      book: weapon.source?.book ?? "",
      page: weapon.source?.page ?? 0,
    },
    items: weapon.items,
    quantity: weapon.quantity ?? 1,
    rating: typeof weapon.rating === "number" ? weapon.rating : undefined,
    reach: meleeWeapon?.reach ?? 0,
    meleeType: meleeWeapon?.meleeType,
    firearmType: firearmWeapon?.firearmType ?? FirearmTypeKey.lightPistol,
    firemodes: firearmWeapon?.firemodes ?? [],
    attachmentPoints: firearmWeapon?.attachmentPoints ?? [],
    recoil: firearmWeapon?.recoil ?? 0,
    ammo: firearmWeapon?.ammo ?? defaultFormValues.ammo,
  }
}

function attributeForWeaponType(weaponType: WeaponType): WeaponFormState["attribute"] {
  if (weaponType === WeaponType.melee) return AttributeKey.strength
  if (weaponType === WeaponType.firearm) return AttributeKey.agility
  return ""
}

export const useWeaponForm = ({ weapon, weaponType, parentId, onSubmit }: WeaponFormOptions) => {
  return useItemForm<WeaponFormState>({
    item: weapon ? weaponToFormState(weapon) : undefined,
    defaultValues: {
      ...defaultFormValues,
      ...(weaponType && { weaponType, attribute: attributeForWeaponType(weaponType) }),
      items: parentId ? { ...defaultFormValues.items, parentId } : defaultFormValues.items,
    },
    onSubmit: (formState, meta) => onSubmit(toWeaponData(formState), meta),
  })
}
