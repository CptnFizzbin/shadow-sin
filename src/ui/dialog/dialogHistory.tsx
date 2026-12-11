import type { FC, PropsWithChildren } from "react"

import type { DialogHistory as PackageDialogHistory } from "@cptn-fizzbin/dialog-ctrl"
import { DialogCtrlProvider } from "@cptn-fizzbin/dialog-ctrl"

/** @deprecated Import `DialogHistory` from `@cptn-fizzbin/dialog-ctrl` instead. */
export type DialogHistory = PackageDialogHistory

/**
 * Supplies the history that dialogs below it use to close on the browser's back button.
 *
 * @deprecated Use `DialogCtrlProvider` from `@cptn-fizzbin/dialog-ctrl` instead.
 */
export const DialogHistoryProvider: FC<PropsWithChildren<{ history: DialogHistory }>> = ({ history, children }) => (
  <DialogCtrlProvider history={history}>{children}</DialogCtrlProvider>
)
