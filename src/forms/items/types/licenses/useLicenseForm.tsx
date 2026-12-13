import type { UUID } from "#common/uuid/uuidUtils.ts"
import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { LicenseData } from "#data/items/licenseData.ts"
import type { GearSubmitMeta } from "#forms/items/gearSubmitMeta.ts"
import { useItemForm, itemDefaults } from "#forms/items/useItemForm.tsx"
import { DefaultFakeLicenseRating, getLicenseCost } from "#rules/items/licenseUtils.ts"

interface LicenseFormOptions {
  parentId?: UUID
  license?: LicenseData
  onSubmit: (data: LicenseData, meta: GearSubmitMeta) => void
}

const defaultValues: LicenseData = {
  ...itemDefaults,
  state: ItemState.available,
  itemType: ItemType.license,
  id: NullUuid,
  name: "",
  isReal: false,
  rating: DefaultFakeLicenseRating,
  cost: getLicenseCost(false, DefaultFakeLicenseRating),
  items: { parentId: NullUuid, childIds: [] },
}

export const useLicenseForm = ({ parentId, license, onSubmit }: LicenseFormOptions) => {
  return useItemForm<LicenseData>({
    item: license,
    defaultValues: { ...defaultValues, items: { ...defaultValues.items, parentId: parentId ?? null } },
    suggestCost: {
      drivers: ["isReal", "rating"],
      getCost: (value) => getLicenseCost(value.isReal, value.rating ?? 0),
    },
    onSubmit: (value, meta) => {
      onSubmit({ ...value, rating: value.isReal ? undefined : value.rating }, meta)
    },
  })
}
