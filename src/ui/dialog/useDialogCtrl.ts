import { useEffect, useState } from "react"

import { useDialogManager } from "@cptn-fizzbin/dialog-ctrl"

import { DialogCtrl } from "./dialogCtrl.ts"

/**
 * Creates a controller whose `open()` supersedes an earlier open instead of throwing.
 *
 * @deprecated Import `useDialogCtrl` from `@cptn-fizzbin/dialog-ctrl` instead.
 */
export function useDialogCtrl<TReturn>() {
  const manager = useDialogManager()
  const [ctrl] = useState(() => new DialogCtrl<TReturn>(manager))
  useEffect(() => () => ctrl.dispose(), [ctrl])
  return ctrl
}
