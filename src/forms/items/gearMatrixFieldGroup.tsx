import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"

import { withFieldGroup } from "#forms/tanstackForm/useAppForm.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"

import { isMatrixPresenceChecked, matrixValueForPresence, matrixValueForWireless } from "./itemMatrixValue.ts"
import { itemFormOpts } from "./useItemForm.tsx"

/**
 * Checkboxes for whether the item has a Matrix presence and, while it does, whether its node's
 * wireless antenna is on. Both write the item's `matrix` field, storing as little as possible. An
 * antenna that has been removed shows as such and can't be switched back on.
 */
export const GearMatrixFieldGroup = withFieldGroup({
  ...itemFormOpts,
  render: ({ group }) => {
    return (
      <group.Subscribe selector={(state) => state.values}>
        {(item) => (
          <group.Field name="matrix">
            {(field) => {
              const current = { ...item, matrix: field.state.value }
              const hasPresence = isMatrixPresenceChecked(current)
              const wireless = MatrixNodeFormulas.getOwnWireless(current)

              return (
                <>
                  <FormControlLabel
                    label="Has Matrix presence"
                    control={(
                      <Checkbox
                        checked={hasPresence}
                        onChange={(_, checked) => field.handleChange(matrixValueForPresence(item, checked))}
                      />
                    )}
                  />
                  {hasPresence && (
                    <FormControlLabel
                      label={wireless === "removed" ? "Wireless removed" : "Wireless on"}
                      disabled={wireless === "removed"}
                      control={(
                        <Checkbox
                          checked={wireless === undefined || wireless === true}
                          onChange={(_, checked) => field.handleChange(matrixValueForWireless(current, checked))}
                        />
                      )}
                    />
                  )}
                </>
              )
            }}
          </group.Field>
        )}
      </group.Subscribe>
    )
  },
})
