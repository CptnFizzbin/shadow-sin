import type { AnyDialogCtrl } from "./dialogCtrl.ts"
import { useCloseOnBrowserBack } from "./useCloseOnBrowserBack.ts"
import { useIsDialogOpen } from "./useIsDialogOpen.ts"

/**
 * Reactive `{ open, onClose }` for spreading onto a modal component that takes those props. The
 * browser's back button closes the dialog too (see `useCloseOnBrowserBack`).
 * Override `onClose` after the spread for a non-default close value.
 *
 * @param ctrl - the dialog's controller
 * @returns the dialog's current `open` state and an `onClose` that closes it with no result
 */
export function useDialogProps(ctrl: AnyDialogCtrl): { open: boolean, onClose: () => void } {
  const open = useIsDialogOpen(ctrl)
  const onClose = () => ctrl.close()
  useCloseOnBrowserBack(open, onClose)
  return { open, onClose }
}
