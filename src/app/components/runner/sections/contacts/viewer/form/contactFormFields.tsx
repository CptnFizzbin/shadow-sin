import Button from "@mui/material/Button"
import FormControl from "@mui/material/FormControl"
import IconButton from "@mui/material/IconButton"
import InputLabel from "@mui/material/InputLabel"
import MenuItem from "@mui/material/MenuItem"
import Select from "@mui/material/Select"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import { RiAddLine, RiDeleteBin6Line } from "@remixicon/react"
import { z } from "zod"

import { FAVOUR_RATING_MAX, FAVOUR_RATING_MIN, FavourDirection } from "#data/contacts/favourData.ts"
import { contactFormOpts } from "#forms/contacts/useContactForm.tsx"
import { withFieldGroup } from "#forms/tanstackForm/useAppForm.ts"
import { CounterInput } from "#ui/form/inputs/counter/counterInput.tsx"
import { Label } from "#ui/text/label.tsx"

import { ContactSkillsEditor } from "./contactSkillsEditor.tsx"

const RATING_MIN = 1
const RATING_MAX = 6

const favourDirectionOptions: { value: FavourDirection, label: string }[] = [
  { value: FavourDirection.contactOwes, label: "They owe you" },
  { value: FavourDirection.runnerOwes, label: "You owe them" },
]

export const ContactFormFields = withFieldGroup({
  ...contactFormOpts,
  render: ({ group }) => {
    return (
      <>
        <group.AppField
          name="name"
          validators={{
            onChange: z.string().min(1, "Name is required"),
          }}
        >
          {(field) => (
            <field.TextField label="Name" fullWidth size="small" autoFocus autoComplete="off" />
          )}
        </group.AppField>

        <Stack direction="row">
          <group.AppField name="connection">
            {(field) => (
              <field.CounterField
                label="Connection"
                fullWidth
                size="small"
                min={RATING_MIN}
                max={RATING_MAX}
              />
            )}
          </group.AppField>

          <group.AppField name="loyalty">
            {(field) => (
              <field.CounterField
                label="Loyalty"
                fullWidth
                size="small"
                min={RATING_MIN}
                max={RATING_MAX}
              />
            )}
          </group.AppField>
        </Stack>

        <group.AppField name="notes">
          {(field) => (
            <field.TextField
              label="Notes (optional)"
              fullWidth
              size="small"
              multiline
              rows={2}
            />
          )}
        </group.AppField>

        <group.AppField name="skills">
          {(field) => (
            <ContactSkillsEditor skills={field.state.value ?? []} onChange={field.handleChange} />
          )}
        </group.AppField>

        <group.AppField name="favours">
          {(field) => {
            const favours = field.state.value ?? []
            return (
              <Stack>
                <Label label="Favours" variant="outlined" />

                {favours.map((favour, index) => (
                  <Stack key={index} direction="row" sx={{ alignItems: "flex-start", flexWrap: "wrap" }}>
                    <TextField
                      label="Description"
                      size="small"
                      value={favour.description}
                      onChange={(e) => field.replaceValue(index, { ...favour, description: e.target.value })}
                      sx={{ flex: "1 1 240px" }}
                    />
                    <CounterInput
                      label="Rating"
                      size="small"
                      min={FAVOUR_RATING_MIN}
                      max={FAVOUR_RATING_MAX}
                      value={favour.rating}
                      onChange={(rating) => field.replaceValue(index, { ...favour, rating: rating ?? FAVOUR_RATING_MIN })}
                      sx={{ width: 120 }}
                    />
                    <FormControl size="small" sx={{ minWidth: 140 }}>
                      <InputLabel>Direction</InputLabel>
                      <Select
                        value={favour.direction}
                        label="Direction"
                        onChange={(e) => field.replaceValue(index, {
                          ...favour,
                          direction: e.target.value as FavourDirection,
                        })}
                      >
                        {favourDirectionOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <IconButton
                      size="small"
                      color="error"
                      aria-label="Remove favour"
                      onClick={() => field.removeValue(index)}
                    >
                      <RiDeleteBin6Line size={16} />
                    </IconButton>
                  </Stack>
                ))}

                <Button
                  variant="outlined"
                  color="secondary"
                  size="small"
                  startIcon={<RiAddLine />}
                  onClick={() => field.pushValue({
                    description: "",
                    direction: FavourDirection.contactOwes,
                    rating: FAVOUR_RATING_MIN,
                  })}
                >
                  Add Favour
                </Button>
              </Stack>
            )
          }}
        </group.AppField>
      </>
    )
  },
})
