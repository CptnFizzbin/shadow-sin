import type { FC } from "react"

import { ChargeTrack } from "#app/components/system/charges/chargeTrack.tsx"
import type { ItemData } from "#data/items/itemData.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"

export interface ItemChargeTrackProps {
  item: ItemData
}

/** The Item's Charges, spent and refilled in the Runner's store. Renders nothing for an Item without Charges. */
export const ItemChargeTrack: FC<ItemChargeTrackProps> = ({ item }) => {
  const dispatch = useRunnerStoreDispatch()
  if (!item.charges) return null

  return (
    <ChargeTrack
      charges={item.charges}
      onChange={(used) => dispatch(Actions.item.setChargesUsed({ itemId: item.id, used }))}
    />
  )
}
