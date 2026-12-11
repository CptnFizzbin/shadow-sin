# @cptn-fizzbin/dialog-ctrl

Promise-based dialog controllers for React. A dialog is declared in the component that uses it, so it inherits that
spot's React context, and the code that opens it awaits the result:

```tsx
const confirmed = await deleteDialog.open()
if (confirmed) deleteItem()
```

The package is headless. It manages open state, results, remounting and browser-back handling, and leaves the dialog
UI to you: any modal component that takes an `open` flag and an `onClose` callback works. There is no provider to mount; unless a router owns your history (see "With a router"), install it and call the
hooks.

**Requires:** React 19.

## Concepts

- **Controller** (`DialogCtrl<TReturn>`): one dialog's state. `open()` shows it and returns a promise; `close(value?)`
  hides it and resolves that promise with the value. The promise resolves with `undefined` when the dialog is
  dismissed without a value.
- **Declared locally, rendered inline.** There is no global registry or provider to mount. The dialog renders where
  you put it, so context from the surrounding tree (themes, stores, routes) reaches it without extra wiring.

## Quick start

Create a controller with `useDialogCtrl`, render your modal from it, and await `ctrl.open()`.

```tsx
import { useDialogCtrl, useIsDialogOpen } from "@cptn-fizzbin/dialog-ctrl"

function DeleteButton({ onConfirmed }: { onConfirmed: () => void }) {
  const ctrl = useDialogCtrl<boolean>()
  const isOpen = useIsDialogOpen(ctrl)

  const handleClick = async () => {
    if (await ctrl.open()) onConfirmed()
  }

  return (
    <>
      <button onClick={handleClick}>Delete</button>
      <Modal open={isOpen} onClose={() => ctrl.close()}>
        <p>Delete this item?</p>
        <button onClick={() => ctrl.close(false)}>Cancel</button>
        <button onClick={() => ctrl.close(true)}>Delete</button>
      </Modal>
    </>
  )
}
```

`Modal` stands for whatever dialog component your UI library provides.

## Controller

| Method | Behavior |
|---|---|
| `open()` | Opens the dialog and returns a promise of its result. Calling it again while open resolves the earlier promise with `undefined` first, so no promise is left hanging. |
| `close(value?)` | Closes the dialog and resolves the promise with `value`, or with a value staged by `save`. Safe to call repeatedly; the promise resolves once. |
| `save(value)` | Stages a result without closing, for a later `close()` with no argument. |
| `result()` | The current promise, for code that didn't call `open()`. |
| `store` | Observable open state (`getState()`, `subscribe()`), shaped for `useSyncExternalStore`. |
| `dispose()` | Reports a still-open dialog as closed without resolving its promise. `useDialogCtrl` calls this on unmount. |

## Hooks

- **`useDialogCtrl<TReturn>()`** returns a controller that stays the same across renders and is disposed on unmount.
- **`useIsDialogOpen(ctrl)`** returns whether the dialog is open and re-renders when that changes.
- **`useDialogProps(ctrl)`** returns `{ open, onClose }`, ready to spread onto a modal component:
  `const dialogProps = useDialogProps(ctrl)`, then `<Modal {...dialogProps}>`.

### `useDialog`: reusable dialogs

For a dialog used from several places, or whose content depends on arguments, wrap it in a hook with `useDialog`. It
returns `{ open, outlet }`: call `open(props)` to show the dialog, and render `outlet` once in the component.

```tsx
import { useState } from "react"

import { useDialog, useIsDialogOpen } from "@cptn-fizzbin/dialog-ctrl"
import type { ControlledDialogProps } from "@cptn-fizzbin/dialog-ctrl"

interface RenameDialogProps extends ControlledDialogProps<string> {
  currentName: string
}

function RenameDialog({ ctrl, currentName }: RenameDialogProps) {
  const isOpen = useIsDialogOpen(ctrl)
  const [name, setName] = useState(currentName)

  return (
    <Modal open={isOpen} onClose={() => ctrl.close()}>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <button onClick={() => ctrl.close(name)}>Save</button>
    </Modal>
  )
}

export const useRenameDialog = () =>
  useDialog<string, { currentName: string }>((ctrl, props) => (
    <RenameDialog ctrl={ctrl} currentName={props.currentName} />
  ))

function Profile({ name, onRenamed }: { name: string, onRenamed: (name: string) => void }) {
  const renameDialog = useRenameDialog()

  const handleRename = async () => {
    const newName = await renameDialog.open({ currentName: name })
    if (newName) onRenamed(newName)
  }

  return (
    <>
      <button onClick={handleRename}>Rename</button>
      {renameDialog.outlet}
    </>
  )
}
```

The dialog's content mounts fresh on every `open()`, so state initialized on first render (such as a form's default
values) never carries over from a previous open.

`ControlledDialogProps<TReturn>` is a ready-made props base for dialog components that take a controller. It carries
the `ctrl` and an optional `onClose` convention for your dialog component to honour: `false` to disable backdrop and
Escape dismissal, or a function to replace the default `ctrl.close()`. The package doesn't act on it itself.

## Browser back button

A modal component closes on the browser's back button with one line, `useCloseOnBrowserBack(open, onClose)`. The hook
adds a history entry while the dialog is open and removes it again however the dialog closes. With nested dialogs,
back closes only the topmost.

```tsx
function Modal({ open, onClose, children }: ModalProps) {
  useCloseOnBrowserBack(open, onClose)
  // ...render the modal
}
```

Call it once per dialog, in the modal component itself, not again in code that wraps it. Passing `undefined` as
`onClose` opts that dialog out.

### With a router

By default the dialogs use `window.history` directly. If a router owns your history, give the library an adapter so
the router sees the dialog entries as its own: wrap your app in `DialogHistoryProvider` with a `DialogHistory`
(`push(state)`, `back()` and `subscribeToBack(listener)`). The package ships no router adapters, and the adapter's
identity must stay stable between renders.

If your router restores scroll position on navigation, use `isDialogBackGuardState(state)` to recognise the dialog
entries and skip restoring for them. `dialogBackGuardState` is the state those entries carry.

## Open-dialog notifications

`addDialogLifecycleListener({ onOpened, onClosed })` registers a listener across all controllers: `onOpened` is
called each time a dialog goes from closed to open, and `onClosed` each time one goes from open to closed (including a
dialog disposed while open). It returns a function that unregisters the listener. Use it to keep an app-wide "is anything open" count, for example
to pause swipe gestures behind a dialog. Register it once at startup, outside the React tree.

## Testing

Controllers have no React dependency, so test logic without rendering:

```ts
const ctrl = new DialogCtrl<boolean>()
const result = ctrl.open()
ctrl.close(true)
await expect(result).resolves.toBe(true)
```
