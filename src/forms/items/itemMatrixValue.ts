import type { ItemData } from "#data/items/itemData.ts"
import type { EntityMatrixData } from "#data/matrix/matrixNodeData.ts"
import { getDefaultMatrixPresence, isMatrixOffByDefault } from "#data/matrix/matrixPresenceDefaults.ts"

// A Matrix stat form field saves an untouched stat as 0, which no Matrix stat can be.
const isSetStat = (value: number | undefined): value is number => value !== undefined && value > 0

/**
 * Whether `item` has a Matrix presence, as the "Has Matrix presence" checkbox shows it.
 *
 * @param item - the Item being edited
 * @returns `false` when its `matrix` turns the node off, or leaves it unset on a type with none by default
 */
export function isMatrixPresenceChecked(item: ItemData): boolean {
  if (item.matrix === undefined) return !isMatrixOffByDefault(item)
  return item.matrix !== false
}

/**
 * The `matrix` value that gives `item` a Matrix presence or takes it away, storing as little as
 * possible: unset when the presence matches the Item type's default.
 *
 * @param item - the Item being edited
 * @param hasPresence - whether it should have a Matrix presence
 * @returns the value to store in its `matrix` field
 */
export function matrixValueForPresence(item: ItemData, hasPresence: boolean): ItemData["matrix"] {
  const offByDefault = isMatrixOffByDefault(item)
  if (hasPresence) return offByDefault ? true : undefined
  return offByDefault ? undefined : false
}

/**
 * The `matrix` value that switches the wireless antenna of `item`'s node on or off, keeping
 * everything else its `matrix` field sets.
 *
 * @param item - the Item being edited; its node must not inherit
 * @param wirelessOn - whether the antenna should be on
 * @returns the value to store in its `matrix` field
 */
export function matrixValueForWireless(item: ItemData, wirelessOn: boolean): ItemData["matrix"] {
  const { wireless: _current, ...rest } = typeof item.matrix === "object" ? item.matrix : {}
  const typeDefault = getDefaultMatrixPresence(item)
  const typeWireless = typeof typeDefault === "object" ? typeDefault.wireless ?? true : true
  // Store the antenna only where it differs from the type's own setting, which fills it otherwise.
  if (wirelessOn === (typeWireless === true)) return rest
  return { ...rest, wireless: wirelessOn }
}

/**
 * Cleans up the `matrix` value an Item form submits: leaves out unset (0) stats, turns a node that
 * sets nothing into unset (or `true` on a type with no node by default), and drops an attachment's
 * node object so it shares its nearest ancestor's node, or has none. A `matrix` that isn't an object is kept as is.
 *
 * @param item - the Item as submitted
 * @returns the value to store in its `matrix` field
 */
export function normalizeItemMatrix(item: ItemData): ItemData["matrix"] {
  const { matrix } = item
  if (typeof matrix !== "object") return matrix

  const { rating, attributes, ...rest } = matrix
  const setAttributes = Object.fromEntries(
    Object.entries(attributes ?? {}).filter(([, value]) => isSetStat(value)),
  )
  const cleaned: EntityMatrixData = {
    ...rest,
    ...(isSetStat(rating) && { rating }),
    ...(Object.keys(setAttributes).length > 0 && { attributes: setAttributes }),
  }

  // The Matrix presence toggle is hidden for attachments: they share their nearest ancestor's node, or have none.
  if (item.items.parentId !== null) return undefined
  const setsNothing = Object.values(cleaned).every((value) => value === undefined)
  if (setsNothing) return isMatrixOffByDefault(item) ? true : undefined
  return cleaned
}
