import type { FC, ReactNode } from "react"
import { Fragment, useEffect, useId, useRef, useState } from "react"

import type { AnyDialogCtrl, DialogCtrl } from "./dialogCtrl.ts"
import { useCtrlInstance } from "./useDialogCtrl.ts"

interface DialogInstance<TProps> {
  key: number
  props: TProps
}

/**
 * Rendered by `useDialog` as its `outlet`. Because it sits in the opener's own JSX, it unmounts
 * with the opener, which is when a dialog left open stops counting as open.
 */
const DialogOutlet: FC<{ ctrl: AnyDialogCtrl, children: ReactNode }> = ({ ctrl, children }) => {
  useEffect(() => () => ctrl.dispose(), [ctrl])
  return children
}

/**
 * Foundation for reusable `use*Dialog()` hooks. Creates one `ctrl` (reused across
 * every `open()` call) and returns `{ open, outlet }` — `outlet` is a node the
 * caller renders once, anywhere in its own JSX, alongside whatever triggers
 * `open(props)`. When the caller unmounts, `outlet` unmounts with it and a dialog still open
 * stops counting as open.
 *
 * `open()` throws `DialogAlreadyOpenError` while the dialog is open, and leaves it untouched.
 *
 * `outlet`'s rendered content remounts fresh on every `open()` call, so components with state
 * initialised at first mount (e.g. a form's default values) never go stale across repeated
 * opens with different props.
 *
 * @example
 * ```tsx
 * export const useAboutDialog = () => useDialog<void>((ctrl) => <AboutDialog ctrl={ctrl} />)
 *
 * export const useRenameDialog = () => useDialog<string, { currentName: string }>(
 *   (ctrl, props) => <RenameDialog ctrl={ctrl} {...props} />,
 * )
 * ```
 */
export function useDialog<TReturn, TProps = void>(
  render: (ctrl: DialogCtrl<TReturn>, props: TProps) => ReactNode,
): { open: (props?: TProps) => Promise<TReturn | undefined>, outlet: ReactNode } {
  const ctrl = useCtrlInstance<TReturn>()
  const [instance, setInstance] = useState<DialogInstance<TProps> | null>(null)
  const instanceId = useId()
  const nextKey = useRef(0)

  const open = (props?: TProps) => {
    // Opened first so an already-open dialog throws before its content is replaced.
    const result = ctrl.open()
    setInstance({ key: nextKey.current++, props: props as TProps })
    return result
  }

  return {
    open,
    outlet: (
      <DialogOutlet ctrl={ctrl}>
        {instance ? <Fragment key={`${instanceId}-${instance.key}`}>{render(ctrl, instance.props)}</Fragment> : null}
      </DialogOutlet>
    ),
  }
}
