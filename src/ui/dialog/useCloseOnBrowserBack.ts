import { useCloseOnBrowserBack as packageUseCloseOnBrowserBack, useDialogManager } from "@cptn-fizzbin/dialog-ctrl"

/**
 * Closes the dialog on the browser's back button, when a history is configured; does nothing
 * otherwise.
 *
 * @param open - whether the dialog is open
 * @param onClose - closes the dialog; `undefined` opts the dialog out
 * @deprecated Import `useCloseOnBrowserBack` from `@cptn-fizzbin/dialog-ctrl` instead. It falls
 *   back to `window.history` when no history is configured.
 */
export function useCloseOnBrowserBack(open: boolean, onClose: (() => void) | undefined): void {
  const hasHistory = useDialogManager().history !== undefined
  packageUseCloseOnBrowserBack(open, hasHistory ? onClose : undefined)
}
