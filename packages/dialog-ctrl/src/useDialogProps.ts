import type { AnyDialogCtrl } from "./dialogCtrl.ts"
import { useIsDialogOpen } from "./useIsDialogOpen.ts"

/**
 * Reactive `{ open, onClose }` for spreading directly onto a raw `Dialog`
 * (`<Dialog {...useDialogProps(ctrl)}>`) — a manual-control alternative to
 * `ControlledDialog`. Add your own `onClosed` after the spread for feature
 * cleanup; override `onClose` after the spread for a non-default close value.
 *
 * @param ctrl - the dialog's controller
 * @returns the dialog's current `open` state and an `onClose` that closes it with no result
 */
export function useDialogProps(ctrl: AnyDialogCtrl): { open: boolean, onClose: () => void } {
  const open = useIsDialogOpen(ctrl)
  return { open, onClose: () => ctrl.close() }
}
