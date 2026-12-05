import type { EntityWithRating } from "#data/entities/traits/entityWithRating.ts"
import type { ItemTraits } from "#data/entities/traits/itemTraits.ts"
import type { TypedAs } from "#data/entities/traits/typedAs.ts"

import type { CarryOnlyState } from "./itemState.ts"
import type { ItemType } from "./itemType.ts"

export type SoftwareData = ItemTraits<CarryOnlyState> & TypedAs<"itemType", ItemType.software> & EntityWithRating
