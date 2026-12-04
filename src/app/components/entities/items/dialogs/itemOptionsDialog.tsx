import Button from "@mui/material/Button"
import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"
import Stack from "@mui/material/Stack"
import type { FC } from "react"
import { useState } from "react"

import { GearMatrixFieldGroup } from "#forms/items/gearMatrixFieldGroup.tsx"
import type { ItemForm } from "#forms/items/useItemForm.tsx"
import { itemFieldMap } from "#forms/items/useItemForm.tsx"
import type { ItemOptionKey, TypeOptionKey } from "#forms/items/useItemOptions.ts"
import { useConfirmDialog } from "#ui/dialog/confirmDialog.tsx"
import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialog } from "#ui/dialog/useDialog.tsx"

interface ItemOptionsDialogProps extends ControlledDialogProps<void> {
  /** The item form, for options stored on the item itself (e.g. its Matrix presence). */
  form: ItemForm
  initialOptions: Record<ItemOptionKey, boolean>
  /** Whether the item's type can apply Game Effects at all; the effects toggle is hidden when not. */
  canHaveEffects: boolean
  /** Options that can't be switched off; their toggles are disabled. Pass them as on in `initialOptions`. */
  requiredOptions: ReadonlySet<TypeOptionKey>
  onChange: (key: ItemOptionKey, value: boolean) => void
}

const toggleOptions: { key: Exclude<ItemOptionKey, "fixed" | "hasEffects">, label: string }[] = [
  { key: "hasRating", label: "Has rating" },
  { key: "multiple", label: "Can have multiple" },
  { key: "showCost", label: "Has cost" },
  { key: "showAvailability", label: "Has availability" },
  { key: "isSubItem", label: "Is attachment / sub-item" },
]

const ItemOptionsDialog: FC<ItemOptionsDialogProps> = ({
  ctrl,
  form,
  initialOptions,
  canHaveEffects,
  requiredOptions,
  onChange,
}) => {
  const [pendingUnfix, setPendingUnfix] = useState(false)
  const [options, setOptions] = useState<Record<ItemOptionKey, boolean>>(initialOptions)
  const confirmDialog = useConfirmDialog()

  const set = (key: ItemOptionKey, value: boolean) => {
    setOptions((prev) => ({ ...prev, [key]: value }))
    onChange(key, value)
  }

  const handleFixedChange = async (checked: boolean) => {
    if (checked) {
      set("fixed", true)
      return
    }

    if (pendingUnfix) return
    setPendingUnfix(true)
    const confirmed = await confirmDialog.confirm({
      title: "Make item removable?",
      body: "This item is integrated into its parent and cannot be removed. Are you sure you want to make it removable?",
      confirmLabel: "Make Removable",
    })
    setPendingUnfix(false)
    if (confirmed) {
      set("fixed", false)
    }
  }

  return (
    <>
      <ControlledDialog ctrl={ctrl} onClose={false}>
        <Dialog.Title>Item Options</Dialog.Title>

        <Dialog.Content>
          <Stack>

            {toggleOptions.map(({ key, label }) => (
              <FormControlLabel
                key={key}
                label={label}
                disabled={requiredOptions.has(key)}
                control={(
                  <Checkbox
                    checked={options[key]}
                    onChange={(e) => set(key, e.target.checked)}
                  />
                )}
              />
            ))}

            <FormControlLabel
              label="Is fixed / integrated item"
              sx={{ pl: 4 }}
              disabled={!options["isSubItem"]}
              control={(
                <Checkbox
                  checked={options["fixed"]}
                  onChange={(e) => handleFixedChange(e.target.checked)}
                />
              )}
            />

            {canHaveEffects && (
              <FormControlLabel
                label="Applies game effects"
                disabled={requiredOptions.has("hasEffects")}
                control={(
                  <Checkbox
                    checked={options["hasEffects"]}
                    onChange={(e) => set("hasEffects", e.target.checked)}
                  />
                )}
              />
            )}

            {/* Attachments share their parent's Matrix node, so have no presence of their own to toggle. */}
            <form.Subscribe selector={(state) => state.values.items.parentId}>
              {(parentId) => !parentId && <GearMatrixFieldGroup form={form} fields={itemFieldMap} />}
            </form.Subscribe>
          </Stack>
        </Dialog.Content>

        <Dialog.Actions>
          <Button onClick={() => ctrl.close()}>Done</Button>
        </Dialog.Actions>
      </ControlledDialog>

      {confirmDialog.outlet}
    </>
  )
}

type UseItemOptionsDialogProps = Omit<ItemOptionsDialogProps, "ctrl" | "onClose">

export const useItemOptionsDialog = () => useDialog<void, UseItemOptionsDialogProps>(
  (ctrl, props) => <ItemOptionsDialog ctrl={ctrl} {...props} />,
)
