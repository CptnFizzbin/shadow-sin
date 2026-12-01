import type { FC } from "react"

import { ItemAttachmentTree } from "#app/components/entities/items/card/itemAttachmentTree.tsx"
import { ItemCard } from "#app/components/ui/cards/itemCard/itemCard.tsx"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import type { DeviceData } from "#data/items/deviceData.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

interface DeviceDataCardProps {
  device: DeviceData
  onOpen?: () => void
  onEdit?: () => void
}

export const DeviceDataCard: FC<DeviceDataCardProps> = ({ device, onOpen, onEdit }) => {
  const dispatch = useRunnerStoreDispatch()
  const programs = useRunnerSelector(ItemSelectors.selectChildrenOf, { itemId: device.id })
  const hasPrograms = Object.keys(programs).length > 0
  const ownMatrix = typeof device.matrix === "object" ? device.matrix : undefined

  const deviceTypeLabel =
    device.deviceType === "commlink"
      ? (device.deviceModel ?? "Commlink")
      : (device.customDeviceType ?? "Device")

  const removeDevice = () => dispatch(Actions.item.removeItem({ id: device.id, removeChildren: true }))

  return (
    <ItemCard item={device} onOpen={onOpen} onEdit={onEdit} onRemove={removeDevice}>
      <ItemCard.SubType label={deviceTypeLabel} />

      <ItemCard.Stat label="Rating" value={ownMatrix?.rating} type="rating" />
      <ItemCard.Stat label="Res" value={ownMatrix?.attributes?.[AttributeKey.response]} />
      <ItemCard.Stat label="Sig" value={ownMatrix?.attributes?.[AttributeKey.signal]} />
      <ItemCard.Stat label="Sys" value={ownMatrix?.attributes?.[AttributeKey.system]} />
      <ItemCard.Stat label="FW" value={ownMatrix?.attributes?.[AttributeKey.firewall]} />

      {hasPrograms && (
        <ItemCard.Layout.BodyRow
          direction="column"
          sx={{ gap: 0.25, paddingLeft: 1, borderLeft: "2px solid", borderColor: "secondary.dark" }}
        >
          <ItemAttachmentTree itemId={device.id} />
        </ItemCard.Layout.BodyRow>
      )}
    </ItemCard>
  )
}
