import type { FC, PropsWithChildren } from "react"
import { createContext, useContext, useLayoutEffect, useState, useSyncExternalStore } from "react"

import type { DialogHistory } from "./dialogHistory.tsx"

/** Everything a `DialogCtrlProvider` configures. Every field is optional. */
export interface DialogCtrlConfig {
  /**
   * The history dialogs use to close on the browser's back button. Needed only when a router owns
   * the browser history; dialogs default to `window.history`. Keep its identity stable, since
   * every open dialog re-registers when it changes.
   */
  history?: DialogHistory
  /** Called each time a dialog goes from closed to open. */
  onDialogOpened?: () => void
  /** Called each time a dialog goes from open to closed, including one disposed while open. */
  onDialogClosed?: () => void
  /**
   * Called each time the last open dialog closes, so no dialog is open any more. Runs after
   * `onDialogClosed` for that dialog.
   */
  onAllDialogsClosed?: () => void
}

/**
 * Tracks every dialog under one `DialogCtrlProvider`: how many are open, and the configuration
 * they share. Controllers report to it; apps read it through the hooks.
 */
export class DialogManager {
  private config: DialogCtrlConfig
  private state = { openCount: 0 }
  private readonly listeners = new Set<() => void>()

  constructor(config: DialogCtrlConfig = {}) {
    this.config = config
  }

  /** The configured history, if any. */
  get history(): DialogHistory | undefined {
    return this.config.history
  }

  /** Replaces the configuration; the provider re-applies its props here whenever they change. */
  configure(config: DialogCtrlConfig): void {
    this.config = config
  }

  /** The number of dialogs currently open. */
  getOpenCount(): number {
    return this.state.openCount
  }

  /** Reports that a dialog opened. Called by controllers. */
  reportOpened(): void {
    this.setOpenCount(this.state.openCount + 1)
    this.config.onDialogOpened?.()
  }

  /** Reports that a dialog closed. Called by controllers. */
  reportClosed(): void {
    const wasOpen = this.state.openCount > 0
    this.setOpenCount(Math.max(0, this.state.openCount - 1))
    this.config.onDialogClosed?.()
    if (wasOpen && this.state.openCount === 0) this.config.onAllDialogsClosed?.()
  }

  readonly getSnapshot = (): number => this.state.openCount

  /**
   * Registers `listener` to be called after every change of the open count.
   *
   * @param listener - called with no arguments; read the new count with `getOpenCount`
   * @returns a function that unregisters `listener`
   */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private setOpenCount(openCount: number): void {
    this.state = { openCount }
    for (const listener of this.listeners) listener()
  }
}

const DialogManagerContext = createContext<DialogManager | undefined>(undefined)

// Used by dialogs rendered outside any provider, so they work with no setup.
let fallbackManager: DialogManager | undefined

/**
 * The manager of the surrounding `DialogCtrlProvider`, or a shared default outside one.
 *
 * @returns the manager controllers report to
 */
export const useDialogManager = (): DialogManager => {
  const provided = useContext(DialogManagerContext)
  return provided ?? getFallbackManager()
}

/**
 * The shared manager for dialogs created outside any provider.
 *
 * @returns the default manager
 */
export const getFallbackManager = (): DialogManager => (fallbackManager ??= new DialogManager())

/**
 * Top-level configuration for every dialog below it: back-button history, and callbacks for
 * dialogs opening and closing. Dialogs work without one; render it once near the root to
 * configure them. It renders no dialogs itself.
 *
 * @example
 * ```tsx
 * <DialogCtrlProvider history={routerHistory} onDialogOpened={pauseGestures} onDialogClosed={resumeGestures}>
 *   <App />
 * </DialogCtrlProvider>
 * ```
 */
export const DialogCtrlProvider: FC<PropsWithChildren<DialogCtrlConfig>> = ({
  children,
  history,
  onDialogOpened,
  onDialogClosed,
  onAllDialogsClosed,
}) => {
  // Built from the first props so children's mount effects, which run before this component's,
  // already see the configuration; later prop changes are applied in the layout effect below.
  const [manager] = useState(() => new DialogManager({ history, onDialogOpened, onDialogClosed, onAllDialogsClosed }))

  useLayoutEffect(() => {
    manager.configure({ history, onDialogOpened, onDialogClosed, onAllDialogsClosed })
  }, [manager, history, onDialogOpened, onDialogClosed, onAllDialogsClosed])

  return <DialogManagerContext value={manager}>{children}</DialogManagerContext>
}

/**
 * Reactive count of the dialogs currently open under the surrounding provider.
 *
 * @returns how many dialogs are open
 */
export function useOpenDialogCount(): number {
  const manager = useDialogManager()
  return useSyncExternalStore(manager.subscribe, manager.getSnapshot)
}

/**
 * Reactive read of whether any dialog is open under the surrounding provider.
 *
 * @returns `true` while at least one dialog is open
 */
export const useIsAnyDialogOpen = (): boolean => useOpenDialogCount() > 0
