import { useEffect, useState } from "react"

import { DialogCtrl } from "./dialogCtrl.ts"
import { useDialogManager } from "./dialogManager.tsx"

/**
 * Creates a controller that reports to the surrounding `DialogCtrlProvider` and stays the same
 * across renders. Disposing it is left to the caller.
 *
 * @returns the controller, stable across renders
 */
export function useCtrlInstance<TReturn>(): DialogCtrl<TReturn> {
  const manager = useDialogManager()
  const [ctrl] = useState(() => new DialogCtrl<TReturn>(manager))
  return ctrl
}

/**
 * Creates a controller that stays the same across renders. When the component using it unmounts,
 * a dialog left open stops counting as open.
 *
 * @returns a controller for one dialog
 */
export function useDialogCtrl<TReturn>(): DialogCtrl<TReturn> {
  const ctrl = useCtrlInstance<TReturn>()
  useEffect(() => () => ctrl.dispose(), [ctrl])
  return ctrl
}
