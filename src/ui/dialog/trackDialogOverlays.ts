import { markOverlayClosed, markOverlayOpened } from "#common/overlay/openOverlayTracker.ts"
import { addDialogLifecycleListener } from "@cptn-fizzbin/dialog-ctrl"

/**
 * Counts every open dialog in the app-wide overlay tracker, so gesture handlers can tell when a
 * dialog is covering the page. Call once at startup.
 *
 * @returns a function that stops the counting
 */
export function trackDialogOverlays(): () => void {
  return addDialogLifecycleListener({ onOpened: markOverlayOpened, onClosed: markOverlayClosed })
}
