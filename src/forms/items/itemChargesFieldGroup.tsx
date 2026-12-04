import FormControlLabel from "@mui/material/FormControlLabel"
import Stack from "@mui/material/Stack"
import Switch from "@mui/material/Switch"
import TextField from "@mui/material/TextField"

import type { ItemCharges } from "#data/items/itemCharges.ts"
import { withFieldGroup } from "#forms/tanstackForm/useAppForm.ts"
import { CounterInput } from "#ui/form/inputs/counter/counterInput.tsx"

import { itemFormOpts } from "./useItemForm.tsx"

const newCharges: ItemCharges = { max: 1, used: 0 }

/**
 * Turns an Item's Charges on or off and sets their maximum and label. Lowering the maximum below
 * the charges already used leaves the track fully spent.
 */
export const ItemChargesFieldGroup = withFieldGroup({
  ...itemFormOpts,
  render: ({ group }) => {
    return (
      <group.Field name="charges">
        {(field) => {
          const charges = field.state.value

          return (
            <Stack>
              <FormControlLabel
                control={(
                  <Switch
                    checked={!!charges}
                    onChange={(_, checked) => field.handleChange(checked ? newCharges : undefined)}
                  />
                )}
                label="This item has limited charges or uses"
              />

              {charges && (
                <Stack direction="row" sx={{ alignItems: "flex-start" }}>
                  <CounterInput
                    label="Max Charges"
                    min={1}
                    value={charges.max}
                    onChange={(max) => {
                      const newMax = Math.max(1, max ?? 1)
                      field.handleChange({ ...charges, max: newMax, used: Math.min(charges.used, newMax) })
                    }}
                    sx={{ flexShrink: 1 }}
                  />

                  <TextField
                    label="Charge Label"
                    size="small"
                    placeholder="Charges"
                    value={charges.label ?? ""}
                    onChange={(event) => {
                      const { label: _previous, ...rest } = charges
                      const label = event.target.value
                      field.handleChange(label ? { ...rest, label } : rest)
                    }}
                    sx={{ flex: 1 }}
                  />
                </Stack>
              )}
            </Stack>
          )
        }}
      </group.Field>
    )
  },
})
