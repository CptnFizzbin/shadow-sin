import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { EntityDamage } from "#data/entities/entityData.ts"
import type { EntityWithAttrs } from "#data/entities/traits/entityWithAttrs.ts"
import type { EntityWithDamage } from "#data/entities/traits/entityWithDamage.ts"

import type { ItemData } from "./itemData.ts"
import { ItemType } from "./itemType.ts"

export enum VehicleCategory {
  vehicle = "vehicle",
  drone = "drone",
}

export interface VehicleData extends ItemData, EntityWithAttrs, EntityWithDamage {
  itemType: ItemType.vehicle
  vehicleCategory: VehicleCategory
  vehicleType: string
  model?: string

  accel: `${number}/${number}`
  speed: number

  seats?: number

  damage: Partial<EntityDamage<DamageTrackKey.physical>>
}

export function isVehicleData(item: ItemData): item is VehicleData {
  return item.itemType === ItemType.vehicle
}
