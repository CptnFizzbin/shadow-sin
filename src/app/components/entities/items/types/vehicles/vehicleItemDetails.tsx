import type { FC } from "react"

import { useAddItemDialogContext } from "#app/components/entities/items/addItemDialogContext.ts"
import { ItemDetailsRoot } from "#app/components/entities/items/details/itemDetailsRoot.tsx"
import { ItemDetailsSlot } from "#app/components/entities/items/details/itemDetailsSlot.tsx"
import type { ItemData } from "#data/items/itemData.ts"
import type { VehicleData } from "#data/items/vehicleData.ts"
import { isNewItem } from "#state/runner/items/items.actions.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

import { useVehicleFormDialog } from "./dialogs/vehicleFormDialog.tsx"

export interface VehicleItemDetailsProps {
  vehicle: VehicleData
  onRemoved?: () => void
  /** Called with an attached mod when its subitem card is tapped, to navigate to its own details page. */
  onOpenAttachment?: (item: ItemData) => void
}

export const VehicleItemDetails: FC<VehicleItemDetailsProps> = ({ vehicle, onRemoved, onOpenAttachment }) => {
  const dispatch = useRunnerStoreDispatch()
  const vehicleFormDialog = useVehicleFormDialog()
  const addItemDialog = useAddItemDialogContext()
  const mods = useRunnerSelector(ItemSelectors.selectChildrenOf, { itemId: vehicle.id })
  const damageMax = 8 + Math.ceil((vehicle.attributes.body ?? 0) / 2)

  const removeVehicle = () => {
    dispatch(Actions.item.removeItem({ id: vehicle.id, removeChildren: true }))
    onRemoved?.()
  }

  const handleDamageChange = (physical: number) => {
    const updated: VehicleData = { ...vehicle, damage: { physical } }
    dispatch(Actions.item.setItem(updated))
  }

  const handleEdit = async () => {
    const saved = await vehicleFormDialog.open({ vehicle })
    if (saved) dispatch(isNewItem(saved) ? Actions.item.addItem(saved) : Actions.item.setItem(saved))
  }

  const handleAddMod = () => addItemDialog.open({ parentId: vehicle.id })

  return (
    <>
      <ItemDetailsRoot
        item={vehicle}
        type={vehicle.vehicleType}
        onEdit={handleEdit}
        onRemove={removeVehicle}
        onAddSubitem={handleAddMod}
      >
        <ItemDetailsSlot.Stat label="Handling" value={vehicle.attributes.handling ?? 0} type="rating" />
        <ItemDetailsSlot.Stat label="Accel" value={vehicle.accel} type="rating" />
        <ItemDetailsSlot.Stat label="Speed" value={vehicle.speed} type="rating" />
        <ItemDetailsSlot.Stat label="Sensor" value={vehicle.attributes.sensors ?? 0} type="rating" />
        <ItemDetailsSlot.Stat label="Armor" value={vehicle.attributes.armor ?? 0} type="rating" />
        <ItemDetailsSlot.Stat label="Body" value={vehicle.attributes.body ?? 0} type="rating" />

        <ItemDetailsSlot.DamageTrack
          label="Physical"
          max={damageMax}
          current={vehicle.damage?.physical ?? 0}
          onChange={handleDamageChange}
        />

        {Object.values(mods).map((mod) => (
          <ItemDetailsSlot.Subitem
            key={mod.id}
            item={mod}
            onOpen={onOpenAttachment ? () => onOpenAttachment(mod) : undefined}
          />
        ))}
      </ItemDetailsRoot>

      {vehicleFormDialog.outlet}
    </>
  )
}
