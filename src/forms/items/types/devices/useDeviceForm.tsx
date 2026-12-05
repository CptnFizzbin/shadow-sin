import { createFieldMap, formOptions } from "@tanstack/form-core"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { AnyDeviceData } from "#data/items/deviceData.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { GearSubmitMeta } from "#forms/items/gearSubmitMeta.ts"
import { useItemForm, withNormalizedMatrix } from "#forms/items/useItemForm.tsx"

interface DeviceFormOptions {
  device?: AnyDeviceData
  parentId?: UUID
  onSubmit: (device: AnyDeviceData, meta: GearSubmitMeta) => void
}

/** A Device's own Matrix stats, edited as flat fields and stored under its `matrix` field. */
interface DeviceMatrixFormFields {
  deviceRating: number
  response: number
  signal: number
  system: number
  firewall: number
}

/**
 * The fields of both Device shapes at once, so switching the Device Type in the form keeps what
 * was typed into the other shape's fields until the form is submitted.
 */
interface DeviceShapeFormFields {
  deviceType: NonNullable<AnyDeviceData["deviceType"]>
  model?: string
  operatingSystem?: string
  customDeviceType?: string
}

type DeviceFormState = Omit<AnyDeviceData, "deviceType"> & DeviceShapeFormFields & DeviceMatrixFormFields

const defaultFormValues: DeviceFormState = {
  kind: EntityKind.item,
  id: NullUuid,
  itemType: ItemType.device,
  name: "",
  cost: 0,
  quantity: 1,
  description: "",
  availability: {
    rating: 0,
    restricted: false,
    forbidden: false,
  },
  source: {
    book: "",
    page: 0,
  },
  items: { parentId: null, childIds: [] },
  effects: [],
  state: ItemState.available,
  matrix: undefined,
  deviceType: "commlink",
  customDeviceType: "",
  model: "",
  operatingSystem: "",
  deviceRating: 0,
  response: 0,
  signal: 0,
  system: 0,
  firewall: 0,
}

export const deviceFieldMap = createFieldMap(defaultFormValues)

export const deviceFormOpts = formOptions({
  defaultValues: defaultFormValues,
})

function deviceToFormState(device: AnyDeviceData): DeviceFormState {
  const matrix = typeof device.matrix === "object" ? device.matrix : undefined
  return {
    ...device,
    deviceType: device.deviceType ?? "other",
    deviceRating: matrix?.rating ?? 0,
    response: matrix?.attributes?.[AttributeKey.response] ?? 0,
    signal: matrix?.attributes?.[AttributeKey.signal] ?? 0,
    system: matrix?.attributes?.[AttributeKey.system] ?? 0,
    firewall: matrix?.attributes?.[AttributeKey.firewall] ?? 0,
  }
}

/** Keeps only the fields of the Device shape the form's Device Type selects. */
function toDeviceShape(values: Omit<DeviceFormState, keyof DeviceMatrixFormFields>): AnyDeviceData {
  const { deviceType, model, operatingSystem, customDeviceType, ...item } = values
  return deviceType === "commlink"
    ? { ...item, deviceType, model, operatingSystem }
    : { ...item, deviceType, customDeviceType }
}

/**
 * Turns the form state into a Device of the selected Device Type, keeping only that shape's fields,
 * and moves the flat Matrix stat fields into its `matrix` field. A Device with no Matrix node of its
 * own (`matrix: false` or `"inherit"`) keeps none of them.
 */
function toDeviceData(values: DeviceFormState): AnyDeviceData {
  const { deviceRating, response, signal, system, firewall, ...shapeFields } = values
  const device = toDeviceShape(shapeFields)
  if (device.matrix === false || device.matrix === "inherit") return device
  const ownMatrix = typeof device.matrix === "object" ? device.matrix : {}

  return withNormalizedMatrix({
    ...device,
    matrix: {
      ...ownMatrix,
      rating: deviceRating,
      attributes: {
        ...ownMatrix.attributes,
        [AttributeKey.response]: response,
        [AttributeKey.signal]: signal,
        [AttributeKey.system]: system,
        [AttributeKey.firewall]: firewall,
      },
    },
  })
}

export const useDeviceForm = ({ device, parentId, onSubmit }: DeviceFormOptions) => {
  return useItemForm<DeviceFormState>({
    item: device ? deviceToFormState(device) : undefined,
    defaultValues: parentId
      ? { ...defaultFormValues, items: { ...defaultFormValues.items, parentId } }
      : defaultFormValues,
    onSubmit: (formState, meta) => onSubmit(toDeviceData(formState), meta),
  })
}
