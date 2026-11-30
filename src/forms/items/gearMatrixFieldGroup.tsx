import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"

import { withFieldGroup } from "#forms/tanstackForm/useAppForm.ts"

import { isMatrixPresenceChecked, matrixValueForPresence } from "./itemMatrixValue.ts"
import { itemFormOpts } from "./useItemForm.tsx"

/**
 * Checkbox for whether the item has a Matrix presence, writing its `matrix` field: unset when the
 * choice matches the item type's default, `false` or `{}` when it overrides it.
 */
export const GearMatrixFieldGroup = withFieldGroup({
  ...itemFormOpts,
  render: ({ group }) => {
    return (
      <group.Subscribe selector={(state) => state.values}>
        {(item) => (
          <group.Field name="matrix">
            {(field) => (
              <FormControlLabel
                label="Has Matrix presence"
                control={(
                  <Checkbox
                    checked={isMatrixPresenceChecked({ ...item, matrix: field.state.value })}
                    onChange={(_, checked) => field.handleChange(matrixValueForPresence(item, checked))}
                  />
                )}
              />
            )}
          </group.Field>
        )}
      </group.Subscribe>
    )
  },
})
