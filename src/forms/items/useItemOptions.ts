import { useState } from "react"

import { NullUuid } from "#common/uuid/uuidUtils.ts"
import type { ItemData } from "#data/items/itemData.ts"

import type { ItemForm } from "./useItemForm.tsx"

export type ItemOptionKey =
  | "hasRating"
  | "multiple"
  | "isSubItem"
  | "fixed"
  | "hasEffects"
  | "showCost"
  | "showAvailability"

/**
 * An item type's starting value for each option it wants switched on or off by default. The
 * default only sets where an option starts; the user can still toggle it in the Item Options dialog
 * wherever the dialog shows it, unless the option is also required (see `useItemOptions`).
 */
export type ItemOptionsDefaults = Partial<Record<TypeOptionKey, boolean>>

/** An option an item type can set: every option except `fixed`, which always comes from the item. */
export type TypeOptionKey = Exclude<ItemOptionKey, "fixed">

/**
 * Computes the initial set of enabled options for an ItemDialog.
 *
 * Each option except `fixed` starts at the item type's default (`defaults`), falling back to on for
 * cost and availability and off for the rest; `fixed` always comes from the item. When editing an
 * existing item, an option is also switched on when its field already carries a meaningful value,
 * so previously-set data is always visible when the dialog reopens.
 *
 * @param initialValues - the item the dialog opens with
 * @param isEditMode - whether the item already exists
 * @param defaults - the item type's default for each option
 * @returns whether each option starts enabled
 */
export function initializeOptions(
  initialValues: ItemData,
  isEditMode: boolean,
  defaults: ItemOptionsDefaults = {},
): Record<ItemOptionKey, boolean> {
  const hasValue = (value: boolean) => isEditMode && value
  return {
    // rating: 0 is not a meaningful value so is treated the same as undefined.
    hasRating: (defaults.hasRating ?? false) || hasValue((initialValues.rating ?? 0) !== 0),
    // quantity defaults to 1 for every item; only enable "multiple" when the stored
    // quantity is explicitly greater than 1, indicating the user intentionally set it.
    multiple: (defaults.multiple ?? false) || hasValue((initialValues.quantity ?? 0) > 1),
    isSubItem: (defaults.isSubItem ?? false) || hasValue(initialValues.items.parentId !== null),
    fixed: initialValues.fixed ?? false,
    hasEffects: (defaults.hasEffects ?? false) || hasValue(initialValues.effects !== undefined),
    // Cost and availability both default to 0, so only a non-zero value counts as set.
    showCost: (defaults.showCost ?? true) || hasValue((initialValues.cost ?? 0) !== 0),
    showAvailability:
      (defaults.showAvailability ?? true) || hasValue((initialValues.availability?.rating ?? 0) !== 0),
  }
}

/**
 * Clears the form field that becomes stale when its controlling option is toggled
 * off. Only a falsey value is cleared — a truthy value is preserved so the data
 * is still available if the user re-enables the option in the same session.
 */
function clearStaleOptionField(
  form: ItemForm,
  key: ItemOptionKey,
): void {
  switch (key) {
    case "hasRating":
      if (!form.state.values.rating) {
        form.setFieldValue("rating", undefined)
      }
      break
    case "multiple":
      if (!form.state.values.quantity) {
        form.setFieldValue("quantity", undefined)
      }
      break
    case "isSubItem":
      if (!form.state.values.items.parentId) {
        form.setFieldValue("items.parentId", null)
      }
      break
    case "hasEffects": {
      const currentEffects = form.state.values.effects
      if (!currentEffects || currentEffects.length === 0) {
        form.setFieldValue("effects", undefined)
      }
      break
    }
    default:
      // fixed has no field of its own; cost and availability always hold a value (their defaults
      // are 0), so there's nothing stale to drop.
      break
  }
}

/**
 * Manages the set of enabled options for an ItemDialog.
 *
 * On mount, options are automatically enabled for any field that already has a
 * meaningful value, so existing items always show their populated fields when
 * the dialog reopens.
 *
 * When the rating, multiple, sub-item or effects option is toggled off, its form field is cleared
 * if its current value is falsey — avoiding stale data in the saved item. Cost and availability
 * keep their values.
 *
 * A required option is always on: it starts on regardless of its default, and switching it off is ignored.
 *
 * @param form - the item form the dialog edits
 * @param defaults - the item type's default for each option
 * @param required - the options the item type requires
 * @returns the current options, and a handler that toggles one
 */
export function useItemOptions(
  form: ItemForm,
  defaults: ItemOptionsDefaults = {},
  required: ReadonlySet<TypeOptionKey> = new Set(),
): [Record<ItemOptionKey, boolean>, (key: ItemOptionKey, value: boolean) => void] {
  const [options, setOptions] = useState<Record<ItemOptionKey, boolean>>(() => {
    const isEditMode = form.state.values.id !== NullUuid
    const requiredDefaults = Object.fromEntries([...required].map((key) => [key, true]))
    return initializeOptions(form.state.values, isEditMode, { ...defaults, ...requiredDefaults })
  })

  const handleOptionChange = (key: ItemOptionKey, value: boolean) => {
    if (!value && key !== "fixed" && required.has(key)) return
    if (!value) {
      clearStaleOptionField(form, key)
    }
    setOptions((prev) => ({ ...prev, [key]: value }))
  }

  return [options, handleOptionChange]
}
