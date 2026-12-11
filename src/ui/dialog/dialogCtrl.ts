import { markOverlayClosed, markOverlayOpened } from "#common/overlay/openOverlayTracker.ts"
import type { AnyDialogCtrl as PackageAnyDialogCtrl } from "@cptn-fizzbin/dialog-ctrl"
import { DialogCtrl as PackageDialogCtrl, DialogManager } from "@cptn-fizzbin/dialog-ctrl"

// Dialogs made with `new DialogCtrl()` have no provider to report to, so they report straight to
// the app-wide overlay tracker.
const overlayTrackingManager = new DialogManager({
  onDialogOpened: markOverlayOpened,
  onDialogClosed: markOverlayClosed,
})

/**
 * Controls the lifecycle of a single dialog. Opening it again while it is open supersedes the
 * earlier `open()`, whose promise resolves with `undefined`.
 *
 * @deprecated Import `DialogCtrl` from `@cptn-fizzbin/dialog-ctrl` instead. Its `open()` throws
 *   when the dialog is already open.
 */
export class DialogCtrl<TReturn> extends PackageDialogCtrl<TReturn> {
  constructor(manager: DialogManager = overlayTrackingManager) {
    super(manager)
  }

  override open(): Promise<TReturn | undefined> {
    if (this.store.getState().open) {
      this.save(undefined as TReturn)
      this.close()
    }
    return super.open()
  }
}

/** @deprecated Import `AnyDialogCtrl` from `@cptn-fizzbin/dialog-ctrl` instead. */
export type AnyDialogCtrl = PackageAnyDialogCtrl
