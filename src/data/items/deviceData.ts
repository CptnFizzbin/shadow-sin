import type { ItemData } from "./itemData.ts"
import type { ItemType } from "./itemType.ts"

export interface DeviceData extends ItemData {
  itemType: ItemType.device

  deviceType?: "commlink" | "other"
  /** Custom label shown when deviceType is "other" */
  customDeviceType?: string
  /** Brand/model name — shown when deviceType is "commlink" */
  deviceModel?: string
  deviceOS?: string

  dataProcessing?: number
  programSlots?: number
}
