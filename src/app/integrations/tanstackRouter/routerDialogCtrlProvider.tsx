import type { RouterHistory } from "@tanstack/react-router"
import { useRouter } from "@tanstack/react-router"
import type { FC, PropsWithChildren } from "react"
import { useMemo } from "react"

import { markOverlayClosed, markOverlayOpened } from "#common/overlay/openOverlayTracker.ts"
import type { DialogHistory } from "@cptn-fizzbin/dialog-ctrl"
import { DialogCtrlProvider } from "@cptn-fizzbin/dialog-ctrl"

/**
 * Adapts a TanStack Router history to the `DialogHistory` that dialogs use to close on the
 * browser's back button.
 *
 * @param history - the router's history
 * @returns a `DialogHistory` that pushes, pops and observes entries on `history`
 */
const createRouterDialogHistory = (history: RouterHistory): DialogHistory => ({
  push: (state) => {
    history.push(history.location.href, state)
    // TanStack's browser history batches the real pushState onto a microtask (to smooth out
    // rapid calls). Force it to land synchronously so the entry actually exists in real browser
    // history before anything else (e.g. a dialog's deferred pop) can act on it.
    history.flush()
  },
  back: () => history.back(),
  subscribeToBack: (listener) => history.subscribe(({ action }) => {
    if (action.type === "BACK") listener()
  }),
})

/**
 * Configures every dialog below it: they close on the browser's back button through the
 * surrounding router's history, and each open dialog counts in the app-wide overlay tracker.
 * Render it inside a `RouterProvider` (or `RouterContextProvider`).
 */
export const RouterDialogCtrlProvider: FC<PropsWithChildren> = ({ children }) => {
  const router = useRouter()
  // Every open dialog's back-button guard re-registers when the adapter's identity changes, so
  // keep it tied to the router's history rather than to each render.
  const dialogHistory = useMemo(() => createRouterDialogHistory(router.history), [router.history])

  return (
    <DialogCtrlProvider
      history={dialogHistory}
      onDialogOpened={markOverlayOpened}
      onDialogClosed={markOverlayClosed}
    >
      {children}
    </DialogCtrlProvider>
  )
}
