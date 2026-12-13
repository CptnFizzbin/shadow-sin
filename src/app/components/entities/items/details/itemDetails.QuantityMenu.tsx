import Button from "@mui/material/Button"
import ListItemIcon from "@mui/material/ListItemIcon"
import ListItemText from "@mui/material/ListItemText"
import Menu from "@mui/material/Menu"
import MenuItem from "@mui/material/MenuItem"
import { RiAddLine, RiEqualizerLine, RiShoppingCartLine } from "@remixicon/react"
import type { FC } from "react"
import { useState } from "react"

import { useAdjustQuantityDialog } from "#app/components/entities/items/dialogs/adjustQuantityDialog.tsx"
import { useBuyQuantityDialog } from "#app/components/entities/items/dialogs/buyQuantityDialog.tsx"
import { useItemStateActions } from "#app/hooks/items/state/useItemStateActions.ts"
import type { ItemData } from "#data/items/itemData.ts"
import { ItemStateAction } from "#rules/items/itemStateRules.ts"
import { useEditorMode } from "#state/editor/editorMode.tsx"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"

interface ItemDetailsQuantityMenuProps {
  item: ItemData
}

/**
 * An "Edit Quantity" button for an Item that tracks a quantity. Its menu offers Buy (while playing
 * the Runner, since it spends nuyen), Use (while the Item offers it), and Adjust.
 */
export const ItemDetailsQuantityMenu: FC<ItemDetailsQuantityMenuProps> = ({ item }) => {
  const dispatch = useRunnerStoreDispatch()
  const { isViewer } = useEditorMode()
  const buyQuantityDialog = useBuyQuantityDialog()
  const adjustQuantityDialog = useAdjustQuantityDialog()
  const spendAction = useItemStateActions(item).find(({ action }) => action === ItemStateAction.use)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  const closeMenu = () => setAnchorEl(null)
  const quantity = item.quantity ?? 0

  const buy = () => {
    closeMenu()
    void buyQuantityDialog.open({
      defaultCost: item.cost ?? 0,
      onPurchase: (purchased, totalCost) => {
        dispatch(Actions.item.patchItem({ itemId: item.id, data: { quantity: quantity + purchased } }))
        dispatch(Actions.nuyen.withdrawNuyen(totalCost, `Bought ${purchased} × ${item.name}`))
      },
    })
  }

  const adjust = () => {
    closeMenu()
    void adjustQuantityDialog.open({
      quantity,
      onAdjust: (adjusted) => dispatch(Actions.item.patchItem({ itemId: item.id, data: { quantity: adjusted } })),
    })
  }

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<RiEqualizerLine size={16} />}
        onClick={(event) => setAnchorEl(event.currentTarget)}
      >
        Edit Quantity
      </Button>

      <Menu anchorEl={anchorEl} open={anchorEl !== null} onClose={closeMenu}>
        {isViewer && (
          <MenuItem onClick={buy}>
            <ListItemIcon><RiShoppingCartLine size={18} /></ListItemIcon>
            <ListItemText>Buy</ListItemText>
          </MenuItem>
        )}

        {spendAction && (
          <MenuItem
            disabled={spendAction.disabled}
            onClick={() => {
              closeMenu()
              spendAction.onClick()
            }}
          >
            <ListItemIcon><spendAction.icon size={18} /></ListItemIcon>
            <ListItemText>Use</ListItemText>
          </MenuItem>
        )}

        <MenuItem onClick={adjust}>
          <ListItemIcon><RiAddLine size={18} /></ListItemIcon>
          <ListItemText>Adjust</ListItemText>
        </MenuItem>
      </Menu>

      {buyQuantityDialog.outlet}
      {adjustQuantityDialog.outlet}
    </>
  )
}
