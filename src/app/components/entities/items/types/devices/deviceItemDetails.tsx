import type { FC } from "react"

import { useAddItemDialogContext } from "#app/components/entities/items/addItemDialogContext.ts"
import { ItemDetailsRoot } from "#app/components/entities/items/details/itemDetailsRoot.tsx"
import { ItemDetailsSlot } from "#app/components/entities/items/details/itemDetailsSlot.tsx"
import type { DeviceData } from "#data/items/deviceData.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemType } from "#data/items/itemType.ts"
import type { ProgramData } from "#data/items/programData.ts"
import { isNewItem } from "#state/runner/items/items.actions.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

import { DeviceProgramsSection } from "./deviceProgramsSection.tsx"
import { useDeviceFormDialog } from "./dialogs/deviceFormDialog.tsx"

export interface DeviceItemDetailsProps {
  device: DeviceData
  onRemoved?: () => void
  onOpenAttachment?: (item: ItemData) => void
}

export const DeviceItemDetails: FC<DeviceItemDetailsProps> = ({
  device,
  onRemoved,
  onOpenAttachment,
}) => {
  const dispatch = useRunnerStoreDispatch()
  const attachments = useRunnerSelector(ItemSelectors.selectChildListOf, { itemId: device.id })
  const deviceFormDialog = useDeviceFormDialog()
  const addItemDialog = useAddItemDialogContext()

  const programs = attachments.filter((item): item is ProgramData => item.itemType === ItemType.program)
  const subitems = attachments.filter((item) => item.itemType !== ItemType.program)

  const deviceTypeLabel =
    device.deviceType === "commlink"
      ? (device.deviceModel ?? "Commlink")
      : (device.customDeviceType ?? "Device")

  const removeDevice = () => {
    dispatch(Actions.item.removeItem({ id: device.id, removeChildren: true }))
    onRemoved?.()
  }

  const handleEdit = async () => {
    const saved = await deviceFormDialog.open({ device })
    if (saved) dispatch(isNewItem(saved) ? Actions.item.addItem(saved) : Actions.item.setItem(saved))
  }

  const handleAddSubitem = () => addItemDialog.open({ parentId: device.id })

  return (
    <>
      <ItemDetailsRoot
        item={device}
        type={deviceTypeLabel}
        onEdit={handleEdit}
        onRemove={removeDevice}
        onAddSubitem={handleAddSubitem}
      >
        {typeof device.matrix === "object" && device.matrix.rating !== undefined && (
          <ItemDetailsSlot.Stat label="Rating" value={device.matrix.rating} type="rating" />
        )}

        <ItemDetailsSlot.Matrix>
          <DeviceProgramsSection device={device} programs={programs} onOpenProgram={onOpenAttachment} />
        </ItemDetailsSlot.Matrix>

        {subitems.map((item) => (
          <ItemDetailsSlot.Subitem
            key={item.id}
            item={item}
            onOpen={onOpenAttachment ? () => onOpenAttachment(item) : undefined}
          />
        ))}
      </ItemDetailsRoot>

      {deviceFormDialog.outlet}
    </>
  )
}
