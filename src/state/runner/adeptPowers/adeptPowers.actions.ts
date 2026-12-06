import { createAction } from "@reduxjs/toolkit"

import { NullUuid } from "#common/uuid/uuidUtils.ts"
import type { AdeptPowerData } from "#data/powers/adeptPowerData.ts"

export const addPower = createAction<AdeptPowerData>("adeptPowers/add")
export const updatePower = createAction<AdeptPowerData>("adeptPowers/update")
export const removePower = createAction<string>("adeptPowers/remove")

export const savePower = createAction("adeptPowers/save", (power: AdeptPowerData) => {
  if (!power.id || power.id === NullUuid) {
    return { payload: { ...power, id: crypto.randomUUID() } }
  }
  return { payload: power }
})
