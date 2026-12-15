import { createFieldMap, formOptions } from "@tanstack/form-core"
import type { AppFieldExtendedReactFormApi } from "@tanstack/react-form"

import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import { useAppForm } from "#forms/tanstackForm/useAppForm.ts"

import type { GearSubmitMeta } from "./gearSubmitMeta.ts"
import { defaultGearSubmitMeta } from "./gearSubmitMeta.ts"
import { normalizeItemMatrix } from "./itemMatrixValue.ts"

interface ItemFormOptions<TData extends ItemData = ItemData> {
  item?: TData
  defaultValues: TData
  onSubmit: (item: TData, meta: GearSubmitMeta) => void
  /**
   * Suggests a `cost` from the item's other values. Whenever a field in `drivers` changes, the
   * form's `cost` is refilled with the suggestion; the user can still overwrite it afterwards.
   */
  suggestCost?: {
    drivers: ReadonlyArray<keyof TData & string>
    getCost: (item: TData) => number
  }
}

export const itemDefaults: ItemData = {
  kind: EntityKind.item,
  id: NullUuid,
  itemType: ItemType.other,
  name: "",
  cost: 0,
  quantity: 1,
  charges: undefined,
  rating: undefined,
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
}

export const itemFieldMap = createFieldMap(itemDefaults)

export const itemFormOpts = formOptions({
  defaultValues: itemDefaults,
})

/**
 * `item` with its `matrix` field cleaned up by {@link normalizeItemMatrix}, leaving the key out
 * altogether when it ends up unset.
 *
 * @param item - the Item as submitted
 * @returns the Item to save
 */
export function withNormalizedMatrix<TData extends ItemData>(item: TData): TData {
  const { matrix: _submitted, ...rest } = item
  const matrix = normalizeItemMatrix(item)
  return (matrix === undefined ? rest : { ...rest, matrix }) as TData
}

export const useItemForm = <TData extends ItemData>({
  item,
  defaultValues: baseDefaults,
  onSubmit,
  suggestCost,
}: ItemFormOptions<TData>) => {
  const defaults: TData = item
    ? { ...baseDefaults, ...item, quantity: item.quantity ?? baseDefaults.quantity }
    : { ...baseDefaults }

  return useAppForm({
    defaultValues: defaults,
    onSubmitMeta: defaultGearSubmitMeta,
    listeners: suggestCost && {
      onChange: ({ formApi, fieldApi }) => {
        if (!(suggestCost.drivers as readonly string[]).includes(fieldApi.name)) return
        formApi.setFieldValue("cost", suggestCost.getCost(formApi.state.values as TData) as never)
      },
    },
    onSubmit: ({ value, meta }) => onSubmit(withNormalizedMatrix(value), meta),
  })
}

export type ItemForm = ReturnType<typeof useItemForm<ItemData>>

/**
 * Accepts any item form (ArmorData, WeaponData, ImplantData, etc.) without
 * requiring unsafe double type assertions. Item-specific forms are assignable to
 * this type because their submit meta matches and the field data is `any`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyItemForm = AppFieldExtendedReactFormApi<any, any, any, any, any, any, any, any, any, any, any, GearSubmitMeta, any, any>
