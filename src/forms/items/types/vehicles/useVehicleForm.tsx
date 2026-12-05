import { createFieldMap, formOptions } from "@tanstack/form-core"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { VehicleData } from "#data/items/vehicleData.ts"
import { VehicleCategory } from "#data/items/vehicleData.ts"
import type { GearSubmitMeta } from "#forms/items/gearSubmitMeta.ts"
import { useItemForm } from "#forms/items/useItemForm.tsx"

interface VehicleFormOptions {
  vehicle?: VehicleData
  vehicleCategory?: VehicleCategory
  parentId?: UUID
  onSubmit: (vehicle: VehicleData, meta: GearSubmitMeta) => void
}

const defaultFormValues = {
  kind: EntityKind.item as const,
  id: NullUuid,
  itemType: ItemType.vehicle as typeof ItemType.vehicle,
  vehicleCategory: VehicleCategory.vehicle,
  vehicleType: "",
  model: "",
  name: "",
  cost: 0,
  description: "",
  quantity: 1,
  availability: {
    rating: 0,
    restricted: false,
    forbidden: false,
  },
  source: {
    book: "",
    page: 0,
  },
  items: { parentId: null, childIds: [] } as VehicleData["items"],
  effects: [] as VehicleData["effects"],
  state: ItemState.available as NonNullable<VehicleData["state"]>,
  matrix: undefined as ItemData["matrix"],
  charges: undefined as ItemData["charges"],

  handling: 0,
  accel: "0/0" as string,
  pilot: 0,
  speed: 0,
  body: 0,
  armor: 0,
  sensor: 0,
  seats: undefined as number | undefined,
  rating: undefined as number | undefined,
  damage: {
    physical: 0,
  },
}

type VehicleFormState = typeof defaultFormValues

export const vehicleFieldMap = createFieldMap(defaultFormValues)

export const vehicleFormOpts = formOptions({
  defaultValues: defaultFormValues,
})

function toVehicleData(values: VehicleFormState): VehicleData {
  return {
    kind: EntityKind.item,
    id: values.id,
    itemType: ItemType.vehicle,
    vehicleCategory: values.vehicleCategory,
    vehicleType: values.vehicleType,
    ...(values.model && { model: values.model }),
    name: values.name,
    cost: values.cost,
    description: values.description,
    quantity: values.quantity,
    availability: values.availability,
    source: values.source,
    items: values.items,
    effects: values.effects,
    state: values.state,
    ...(values.matrix !== undefined && { matrix: values.matrix }),
    ...(values.charges !== undefined && { charges: values.charges }),
    attributes: {
      handling: values.handling,
      pilot: values.pilot,
      body: values.body,
      armor: values.armor,
      sensors: values.sensor,
    },
    accel: values.accel as VehicleData["accel"],
    speed: values.speed,
    ...(values.seats !== undefined && { seats: values.seats }),
    ...(values.rating !== undefined && { rating: values.rating }),
    damage: {
      physical: values.damage.physical,
    },
  }
}

function vehicleToFormState(vehicle: VehicleData): VehicleFormState {
  return {
    ...defaultFormValues,
    id: vehicle.id,
    vehicleCategory: vehicle.vehicleCategory,
    vehicleType: vehicle.vehicleType ?? "",
    model: vehicle.model ?? "",
    name: vehicle.name,
    cost: vehicle.cost ?? 0,
    description: vehicle.description ?? "",
    quantity: vehicle.quantity ?? 1,
    availability: {
      rating: vehicle.availability?.rating ?? 0,
      restricted: vehicle.availability?.restricted ?? false,
      forbidden: vehicle.availability?.forbidden ?? false,
    },
    source: {
      book: vehicle.source?.book ?? "",
      page: vehicle.source?.page ?? 0,
    },
    items: vehicle.items,
    effects: vehicle.effects ?? [],
    state: vehicle.state ?? ItemState.available,
    matrix: vehicle.matrix,
    charges: vehicle.charges,
    handling: vehicle.attributes.handling ?? 0,
    accel: vehicle.accel,
    pilot: vehicle.attributes.pilot ?? 0,
    speed: vehicle.speed,
    body: vehicle.attributes.body ?? 0,
    armor: vehicle.attributes.armor ?? 0,
    sensor: vehicle.attributes.sensors ?? 0,
    seats: vehicle.seats,
    rating: typeof vehicle.rating === "number" ? vehicle.rating : undefined,
    damage: {
      physical: vehicle.damage?.physical ?? 0,
    },
  }
}

export const useVehicleForm = ({ vehicle, vehicleCategory, parentId, onSubmit }: VehicleFormOptions) => {
  return useItemForm<VehicleFormState>({
    item: vehicle ? vehicleToFormState(vehicle) : undefined,
    defaultValues: {
      ...defaultFormValues,
      vehicleCategory: vehicleCategory ?? VehicleCategory.vehicle,
      items: parentId ? { ...defaultFormValues.items, parentId } : defaultFormValues.items,
    },
    onSubmit: (formState, meta) => onSubmit(toVehicleData(formState), meta),
  })
}
