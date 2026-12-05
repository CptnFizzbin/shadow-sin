import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { ItemData } from "./itemData.ts"
import type { ImplantableState } from "./itemState.ts"
import { ItemType } from "./itemType.ts"

export enum ImplantType {
  cyberware = "cyberware",
  bioware = "bioware",
}

export enum ImplantGrade {
  standard = "standard",
  alpha = "alpha",
  beta = "beta",
  delta = "delta",
}

export enum ImplantLocation {
  head = "head",
  eyes = "eyes",
  ears = "ears",

  torso = "torso",

  rightHand = "right hand",
  leftHand = "left hand",

  rightArm = "right arm",
  leftArm = "left arm",

  rightLeg = "right leg",
  leftLeg = "left leg",

  rightFoot = "right foot",
  leftFoot = "left foot",

}

/** The fields only an Implant has. */
type EntityWithFieldsForImplant = {
  grade?: ImplantGrade
  essenceCost: number
  location?: ImplantLocation
  capacity?: number
  capacityCost?: number
}

export type ImplantData =
  & ItemTraits<ImplantableState>
  & TypedAs<"itemType", ItemType.implant>
  & Partial<TypedAs<"implantType", ImplantType | string>>
  & EntityWithFieldsForImplant

export function isImplant(item: ItemData): item is ImplantData {
  return item.itemType === ItemType.implant
}
