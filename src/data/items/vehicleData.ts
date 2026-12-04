import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { EntityDamage } from "#data/entities/entityData.ts"
import type { EntityWithAttrs } from "#data/entities/traits/entityWithAttrs.ts"

import type { ItemData } from "./itemData.ts"
import { ItemType } from "./itemType.ts"

export enum VehicleCategory {
  vehicle = "vehicle",
  drone = "drone",
}

export interface VehicleData extends ItemData, EntityWithAttrs {
  itemType: ItemType.vehicle
  vehicleCategory: VehicleCategory
  vehicleType: string
  model?: string

  /** Handling, Armor, Body, Pilot and Sensors; `accel` and `speed` are not Attributes and stay plain fields. */
  accel: `${number}/${number}`
  speed: number

  seats?: number

  damage?: EntityDamage<DamageTrackKey.physical>
}

export function isVehicleData(item: ItemData): item is VehicleData {
  return item.itemType === ItemType.vehicle
}
