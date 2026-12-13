import Button from "@mui/material/Button"
import Stack from "@mui/material/Stack"
import type { FC } from "react"
import { useState } from "react"

import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialog } from "#ui/dialog/useDialog.tsx"
import { CounterInput } from "#ui/form/inputs/counter/counterInput.tsx"

interface AdjustQuantityDialogProps extends ControlledDialogProps<void> {
  quantity: number
  onAdjust: (quantity: number) => void
}

const AdjustQuantityDialog: FC<AdjustQuantityDialogProps> = ({ ctrl, quantity: initialQuantity, onAdjust }) => {
  const [quantity, setQuantity] = useState(initialQuantity)

  return (
    <ControlledDialog ctrl={ctrl} onClose={false}>
      <Dialog.Title>Adjust Quantity</Dialog.Title>

      <Dialog.Content>
        <Stack sx={{ paddingTop: 2 }}>
          <CounterInput
            label="Quantity"
            size="small"
            value={quantity}
            onChange={(value) => setQuantity(value ?? 0)}
            min={0}
            step={1}
          />
        </Stack>
      </Dialog.Content>

      <Dialog.Actions>
        <Button onClick={() => ctrl.close()}>Cancel</Button>

        <Button
          variant="contained"
          onClick={() => {
            onAdjust(quantity)
            ctrl.close()
          }}
        >
          Set Quantity
        </Button>
      </Dialog.Actions>
    </ControlledDialog>
  )
}

type UseAdjustQuantityDialogProps = Omit<AdjustQuantityDialogProps, keyof ControlledDialogProps<void>>

/** Opens a dialog that sets an Item's quantity directly, without touching the Runner's nuyen. */
export const useAdjustQuantityDialog = () => useDialog<void, UseAdjustQuantityDialogProps>(
  (ctrl, props) => <AdjustQuantityDialog ctrl={ctrl} {...props} />,
)
