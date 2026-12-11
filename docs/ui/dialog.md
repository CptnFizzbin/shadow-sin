# Dialog

**Location:** `src/ui/dialog/` (MUI components) and `packages/dialog-ctrl/` (the headless controller package
`@cptn-fizzbin/dialog-ctrl`)
**Import:** `import { Dialog, ControlledDialog } from "#ui/dialog/dialog.tsx"`

A compound modal dialog that wraps MUI's dialog family and enforces a consistent look across the application. Dialogs
are always full-width; use `maxWidth` to control how wide they can grow.

The headless controller's old `#ui/dialog/` entry points are deprecated aliases of `@cptn-fizzbin/dialog-ctrl`, and keep
their original behavior where it differs from the package (for example, calling `open()` on a dialog that is already
open supersedes the earlier call instead of throwing). New code imports from the package.

Dialogs are controlled by a `DialogCtrl<TReturn>` — a small object with `open()`, `close(value?)`, `save(value)`, and
`result()`. No provider is needed to open a dialog, and there is no global registry or per-scope mounting to get right: a `ctrl` is created
locally (via `useDialogCtrl()` or the `useDialog()` hook below) and the dialog it controls is rendered inline, right
where it's used. See `docs/adr/0004-dialog-api-goes-local-only.md` for why this replaced the old `DialogApi` pattern.

## Slots

| Slot             | Description                                                       |
|------------------|-------------------------------------------------------------------|
| `Dialog.Title`   | Header line rendered above the content area                       |
| `Dialog.Content` | Scrollable body; accepts a `dividers` prop to add separator lines |
| `Dialog.Actions` | Footer row for action buttons                                     |

## Props

### `Dialog` (root)

| Prop         | Type                                            | Default | Description                                                                              |
|--------------|--------------------------------------------------|---------|--------------------------------------------------------------------------------------|
| `open`       | `boolean`                                       | —       | Whether the dialog is visible                                                            |
| `onClose`    | `() => void`                                    | —       | Called when the dialog should close (backdrop click, Escape key, or explicit button)     |
| `onClosed`   | `() => void`                                    | —       | Called after the exit animation finishes — use this for cleanup that outlives the dialog |
| `maxWidth`   | `"xs" \| "sm" \| "md" \| "lg" \| "xl" \| false` | `"sm"`  | Maximum width breakpoint                                                                 |
| `fullScreen` | `boolean`                                        | —       | Render the dialog full-screen (useful on narrow viewports)                               |

### `ControlledDialog`

| Prop         | Type                                       | Default | Description                                                                     |
|--------------|---------------------------------------------|---------|-----------------------------------------------------------------------------|
| `ctrl`       | `DialogCtrl<TReturn>`                      | —       | The control object driving `open`/`close`                                       |
| `onClose`    | `false \| ((value?: TReturn) => void)`     | —       | Omit to call `ctrl.close()`; `false` disables backdrop/Escape close; a function overrides the default (e.g. to close with a specific value) |
| `onClosed`   | `() => void`                               | —       | Called after the exit animation finishes — for cleanup that outlives the dialog |
| ...          | `DialogRootProps` (minus `open`/`onClose`) | —       | `maxWidth`, `fullScreen`, etc.                                                   |

### `Dialog.Content`

| Prop       | Type      | Default | Description                                     |
|------------|-----------|---------|-------------------------------------------------|
| `dividers` | `boolean` | —       | Add a top and bottom border to the content area |

`Dialog.Title` and `Dialog.Actions` accept only `children`.

## Usage

### Simple inline dialog

The most direct pattern: create a `ctrl` with `useDialogCtrl()`, render `ControlledDialog` locally, and `await
ctrl.open()` from wherever you want to trigger it.

```tsx
import Button from "@mui/material/Button"

import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialogCtrl } from "@cptn-fizzbin/dialog-ctrl"

export const DeleteItemButton = ({ onConfirm }: { onConfirm: () => void }) => {
  const ctrl = useDialogCtrl<boolean>()

  const handleClick = async () => {
    if (await ctrl.open()) onConfirm()
  }

  return (
    <>
      <Button color="error" onClick={handleClick}>Delete</Button>
      <ControlledDialog ctrl={ctrl} maxWidth="xs">
        <Dialog.Title>Delete item?</Dialog.Title>
        <Dialog.Content>This action cannot be undone.</Dialog.Content>
        <Dialog.Actions>
          <Button color="secondary" onClick={() => ctrl.close(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={() => ctrl.close(true)}>Delete</Button>
        </Dialog.Actions>
      </ControlledDialog>
    </>
  )
}
```

### Reusable dialog hook — `useDialog`

For a dialog reused across many call sites (form dialogs, confirm/alert prompts), wrap it in a `use*Dialog()` hook
built on `useDialog<TReturn, TProps>(render)`. It returns `{ open, outlet }`: `open(props)` opens the dialog and
returns a promise of the result; `outlet` is a small node the caller must render once, anywhere in its own JSX.
Don't destructure the returned object at the call site — keep it named and access `.open()`/`.outlet` off it.

```tsx
import Button from "@mui/material/Button"
import type { FC } from "react"

import type { ControlledDialogProps } from "@cptn-fizzbin/dialog-ctrl"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialog } from "@cptn-fizzbin/dialog-ctrl"
import { useAppForm } from "#forms/tanstackForm/useAppForm.ts"

interface AddKarmaDialogProps extends ControlledDialogProps<void> {}

const AddKarmaDialog: FC<AddKarmaDialogProps> = ({ ctrl }) => {
  const form = useAppForm({
    defaultValues: { amount: 1 },
    onSubmit: ({ value }) => {
      karmaStore.addKarma(value.amount)
      ctrl.close()
    },
  })

  return (
    <ControlledDialog ctrl={ctrl} maxWidth="xs">
      <Dialog.Title>Add Karma</Dialog.Title>
      <Dialog.Content>{/* fields */}</Dialog.Content>
      <Dialog.Actions>
        <Button color="secondary" onClick={() => ctrl.close()}>Cancel</Button>
        <Button variant="contained" onClick={() => form.handleSubmit()}>Add</Button>
      </Dialog.Actions>
    </ControlledDialog>
  )
}

export const useAddKarmaDialog = () => useDialog<void, void>((ctrl) => <AddKarmaDialog ctrl={ctrl} />)
```

```tsx
// At the call site:
const addKarmaDialog = useAddKarmaDialog()

return (
  <>
    <Button onClick={() => addKarmaDialog.open()}>Add Karma</Button>
    {addKarmaDialog.outlet}
  </>
)
```

For a dialog whose content varies per call (e.g. editing a specific item), add a `TProps` type — `useDialog` remounts
the rendered content fresh on every `open(props)` call, so TanStack Form's frozen `defaultValues` are never stale even
when the same hook instance is reused to edit different items:

```tsx
export const useWeaponFormDialog = () => useDialog<WeaponData, { weapon?: WeaponData }>(
  (ctrl, props) => <WeaponFormDialog ctrl={ctrl} {...props} />,
)

// At the call site:
const weaponFormDialog = useWeaponFormDialog()

const handleEdit = async (weapon: WeaponData) => {
  const updated = await weaponFormDialog.open({ weapon })
  if (updated) gearStore.save(updated)
}
```

### Confirm / alert prompts

`useConfirmDialog()` and `useAlertDialog()` are `useDialog`-based hooks that ship with the app for the common
confirm-before-destructive-action and error-alert cases. Both return an `outlet` node alongside their trigger function
— render it once next to whatever calls the trigger:

```tsx
import { useConfirmDialog } from "#ui/dialog/confirmDialog.tsx"

const confirmDialog = useConfirmDialog()

const handleRemove = async () => {
  if (await confirmDialog.confirm({ title: "Remove implant?", body: "This cannot be undone." })) {
    gearStore.remove(implant)
  }
}

return (
  <>
    <MenuItem onClick={handleRemove}>Remove</MenuItem>
    {confirmDialog.outlet}
  </>
)
```

### Manual control — `useDialogProps`

For cases needing more control than `ControlledDialog` offers (e.g. custom close values per interaction), spread
`useDialogProps(ctrl)` directly onto the raw `Dialog` instead:

```tsx
import { useDialogProps } from "@cptn-fizzbin/dialog-ctrl"

const ctrl = useDialogCtrl<boolean>()
const dialogProps = useDialogProps(ctrl)

return (
  <Dialog {...dialogProps} maxWidth="xs">
    <Dialog.Title>Are you sure?</Dialog.Title>
    <Dialog.Actions>
      <Button onClick={() => ctrl.close(true)}>Yes</Button>
    </Dialog.Actions>
  </Dialog>
)
```

`useDialogProps` returns a reactive `{ open, onClose }` (`onClose` defaults to `ctrl.close()`); add your own
`onClosed` after the spread for feature-level cleanup, and override `onClose` after the spread if you need a
non-default close value.

### Fully inline `useState` dialog

For a one-off dialog with no reusable `ctrl` semantics at all — e.g. no need to `await` a result — plain `useState`
is still the simplest option:

```tsx
import Button from "@mui/material/Button"
import { useState } from "react"

import { Dialog } from "#ui/dialog/dialog.tsx"

export const ExamplePage = () => {
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setDialogOpen(true)}>Open</Button>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onClosed={() => {/* optional cleanup */}}
        maxWidth="xs"
      >
        <Dialog.Title>Hello</Dialog.Title>
        <Dialog.Content>Some content here.</Dialog.Content>
        <Dialog.Actions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
        </Dialog.Actions>
      </Dialog>
    </>
  )
}
```

If this pattern reuses a single mounted instance to edit different targets (like `SpiritList` does), add
`key={item?.id ?? "new"}` to the `Dialog` element so it remounts (and re-initializes any form) when the target
changes — see `src/app/components/AGENTS.md` → *Dialogs and forms*. `useDialog`-based dialogs don't need this since they remount
automatically on every `open()` call (the outlet always renders fresh).

## Guidelines

- **Prefer `useDialog` + a `use*Dialog` hook** for any dialog used from more than one place, or whose content varies
  per call. Use the plain inline `ControlledDialog` pattern for genuinely one-off dialogs.
- Every dialog renders at its caller's real position in the tree — React context (`CharacterSheetProvider`, etc.)
  propagates normally with no provider or scoping to set up.
- **Browser back button**: any dismissable dialog (a `ControlledDialog` without `onClose={false}`, or a raw `Dialog`
  given an `onClose`) closes when the user presses back, provided a history is configured. The dialog never touches the
  router itself; the app configures a router-backed history at its root through `RouterDialogHistoryProvider`, which
  wraps the package's `DialogCtrlProvider`. Without one, such as in a bare component test, these dialogs ignore the
  back button. (A modal built directly on the package's `useCloseOnBrowserBack` falls back to `window.history`.) With
  dialogs open on top of each other, back closes only the topmost one.
- **`onClosed` vs `onClose`**: `onClose` triggers the close animation; `onClosed` fires after it finishes. Dialogs from
  `useDialog` remount on every `open()`, so they never reset their own form state in `onClosed`; use it only for
  cleanup outside the dialog (e.g. navigating back to a hub).
- **`maxWidth`**: default is `"sm"`. Use `"xs"` for simple confirmation prompts and `"md"` / `"lg"` for complex forms
  with many fields.
- **Do not** pass `sx`, `className`, `slotProps`, or other MUI styling props — they are intentionally not forwarded so
  dialog appearance stays consistent.
