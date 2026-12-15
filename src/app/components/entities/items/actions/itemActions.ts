import { NullUuid } from "#common/uuid/uuidUtils.ts"
import type { ItemData } from "#data/items/itemData.ts"
import type { ItemState } from "#data/items/itemState.ts"
import { ItemType } from "#data/items/itemType.ts"
import { isFocusData } from "#data/items/magicalData.ts"
import {
  doesUseChangeState,
  getItemState,
  getItemStateActions,
  getItemStateLabel,
  isItemOnHand,
  isItemStateWithinParent,
  ItemStateAction,
  itemStateActionTargets,
} from "#rules/items/itemStateRules.ts"

/** Something a Player can do with an Item from its actions dialog. */
export enum ItemAction {
  equip = "equip",
  unequip = "unequip",
  implant = "implant",
  extract = "extract",
  stash = "stash",
  unstash = "unstash",
  use = "use",
  endEffect = "endEffect",
  bond = "bond",
  unbond = "unbond",
  attack = "attack",
  run = "run",
  edit = "edit",
  duplicate = "duplicate",
  sell = "sell",
  delete = "delete",
}

interface ItemActionContext {
  /** Whether the Item is an Attachment. A fixed Attachment can't be sold or deleted on its own. */
  isAttachment: boolean
  /**
   * The state of the Item's parent, when it is an Attachment. An Attachment is never offered a
   * state more present than its parent's.
   */
  parentState?: ItemState
  /** Whether the Runner is being played (the Viewer) rather than built. */
  isViewer: boolean
}

const itemActionForStateAction: Record<ItemStateAction, ItemAction> = {
  [ItemStateAction.equip]: ItemAction.equip,
  [ItemStateAction.unequip]: ItemAction.unequip,
  [ItemStateAction.implant]: ItemAction.implant,
  [ItemStateAction.extract]: ItemAction.extract,
  [ItemStateAction.stash]: ItemAction.stash,
  [ItemStateAction.unstash]: ItemAction.unstash,
  [ItemStateAction.use]: ItemAction.use,
  [ItemStateAction.endEffect]: ItemAction.endEffect,
}

const stateActionForItemAction: Partial<Record<ItemAction, ItemStateAction>> = {
  [ItemAction.equip]: ItemStateAction.equip,
  [ItemAction.unequip]: ItemStateAction.unequip,
  [ItemAction.implant]: ItemStateAction.implant,
  [ItemAction.extract]: ItemStateAction.extract,
  [ItemAction.stash]: ItemStateAction.stash,
  [ItemAction.unstash]: ItemStateAction.unstash,
  [ItemAction.use]: ItemStateAction.use,
  [ItemAction.endEffect]: ItemStateAction.endEffect,
}

/** The actions an Item offers, in the order its actions dialog lists them. */
export function getItemActions(
  item: ItemData,
  { isAttachment, parentState, isViewer }: ItemActionContext,
): ItemAction[] {
  const actions: ItemAction[] = getItemStateActions(item)
    .filter((stateAction) =>
      // Using a non-Consumable leaves its state alone, so its parent can't hold it back.
      (stateAction === ItemStateAction.use && !doesUseChangeState(item))
      || isItemStateWithinParent(itemStateActionTargets[stateAction], parentState))
    .map((stateAction) => itemActionForStateAction[stateAction])

  // A Focus has to be Bonded before it can be Equipped, so Bond takes Equip's place at the front.
  if (isFocusData(item)) {
    if (item.bonded) actions.push(ItemAction.unbond)
    else actions.unshift(ItemAction.bond)
  }

  if (isViewer && isItemOnHand(item)) {
    if (item.itemType === ItemType.weapon) actions.push(ItemAction.attack)
    if (item.itemType === ItemType.program) actions.push(ItemAction.run)
  }

  actions.push(ItemAction.edit)

  // A fixed Attachment is part of its parent, so it goes wherever its parent goes.
  const isRemovable = !(isAttachment && item.fixed)
  if (isRemovable) {
    // A credstick holds money, so a copy would mint it out of nothing.
    if (item.itemType !== ItemType.credstick) actions.push(ItemAction.duplicate)
    if (isViewer) actions.push(ItemAction.sell)
    actions.push(ItemAction.delete)
  }

  return actions
}

/** The on-screen label for an Item's state, e.g. Equipped, Implanted, Active, Available, Loaded, or Stashed. */
export function getItemStateDisplayLabel(item: ItemData): string {
  return getItemStateLabel(item.itemType, getItemState(item))
}

/** The state an Item moves into when the Player picks `action`, if `action` changes its state. */
export function getItemActionTargetState(action: ItemAction): ItemState | undefined {
  const stateAction = stateActionForItemAction[action]
  return stateAction ? itemStateActionTargets[stateAction] : undefined
}

/**
 * An unsaved copy of an Item, named "<name> (copy)", ready to be opened in its edit form. It keeps
 * the original's parent but none of its Attachments (those are copied once the copy is saved), and
 * has no id until it is saved.
 *
 * @param item - the Item to copy
 * @returns the copy, which `isNewItem` reports as new
 */
export function createItemCopy(item: ItemData): ItemData {
  return {
    ...item,
    id: NullUuid,
    name: `${item.name} (copy)`,
    items: { parentId: item.items.parentId, childIds: [] },
  }
}
