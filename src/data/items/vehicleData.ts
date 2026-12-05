import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { EntityDamage } from "#data/entities/entityData.ts"
import type { EntityWithAttrs } from "#data/entities/traits/entityWithAttrs.ts"
import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { ItemData } from "./itemData.ts"
import type { CarryOnlyState } from "./itemState.ts"
import { ItemType } from "./itemType.ts"

export enum VehicleCategory {
  vehicle = "vehicle",
  drone = "drone",
}

/** The fields only a Vehicle has. */
type EntityWithFieldsForVehicle = {
  model?: string
  accel: `${number}/${number}`
  speed: number
  seats?: number
  // TODO: replace with `EntityWithDamage<DamageTrackKey.physical>` once a migration gives every stored
  // Vehicle a `physical` track (stage 4 of docs/features/0024-entity-trait-composition.md).
  damage: Partial<EntityDamage<DamageTrackKey.physical>>
}

export type VehicleData =
  & ItemTraits<CarryOnlyState>
  & TypedAs<"itemType", ItemType.vehicle>
  & TypedAs<"vehicleCategory", VehicleCategory>
  & TypedAs<"vehicleType", string>
  & EntityWithAttrs
  & EntityWithFieldsForVehicle

export function isVehicleData(item: ItemData): item is VehicleData {
  return item.itemType === ItemType.vehicle
}
