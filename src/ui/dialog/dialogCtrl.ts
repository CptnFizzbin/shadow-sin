import type { AnyDialogCtrl as PackageAnyDialogCtrl, DialogCtrl as PackageDialogCtrl } from "@cptn-fizzbin/dialog-ctrl"
import { DialogCtrl as PackageDialogCtrlClass } from "@cptn-fizzbin/dialog-ctrl"

/** @deprecated Import `DialogCtrl` from `@cptn-fizzbin/dialog-ctrl` instead. */
export const DialogCtrl = PackageDialogCtrlClass

/** @deprecated Import `DialogCtrl` from `@cptn-fizzbin/dialog-ctrl` instead. */
export type DialogCtrl<TReturn> = PackageDialogCtrl<TReturn>

/** @deprecated Import `AnyDialogCtrl` from `@cptn-fizzbin/dialog-ctrl` instead. */
export type AnyDialogCtrl = PackageAnyDialogCtrl
