import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { CarryOnlyState } from "./itemState.ts"
import type { ItemType } from "./itemType.ts"

export enum ProgramType {
  agent = "agent",
  attack = "attack",
  browse = "browse",
  command = "command",
  dataSearch = "dataSearch",
  decrypt = "decrypt",
  eccm = "eccm",
  edit = "edit",
  encrypt = "encrypt",
  exploit = "exploit",
  medic = "medic",
  scan = "scan",
  spoof = "spoof",
  stealth = "stealth",
  track = "track",
  other = "other",
}

export type ProgramData =
  & ItemTraits<CarryOnlyState>
  & TypedAs<"itemType", ItemType.program>
  & TypedAs<"programType", ProgramType>
  & EntityWithRating
