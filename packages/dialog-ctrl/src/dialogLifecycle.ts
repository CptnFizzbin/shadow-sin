/** Receives a notification each time a dialog starts or stops being open. */
export interface DialogLifecycleListener {
  /** Called when a dialog goes from closed to open. */
  onOpened: () => void
  /** Called when a dialog goes from open to closed, or is disposed while open. */
  onClosed: () => void
}

const listeners = new Set<DialogLifecycleListener>()

/**
 * Registers `listener` for every dialog's open and close transitions, across all controllers. Lets
 * an app keep a count of open dialogs, for example, without the dialogs knowing about it.
 *
 * @param listener - notified once per closed-to-open and open-to-closed transition
 * @returns a function that unregisters `listener`
 */
export function addDialogLifecycleListener(listener: DialogLifecycleListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Notifies every registered listener that a dialog opened. */
export function notifyDialogOpened(): void {
  for (const listener of listeners) listener.onOpened()
}

/** Notifies every registered listener that a dialog closed. */
export function notifyDialogClosed(): void {
  for (const listener of listeners) listener.onClosed()
}
