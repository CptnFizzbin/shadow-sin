import { act, render, renderHook, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { DialogCtrlProvider, useIsAnyDialogOpen, useOpenDialogCount } from "./dialogManager.tsx"
import { useDialog } from "./useDialog.tsx"
import { useDialogCtrl } from "./useDialogCtrl.ts"

describe("DialogCtrlProvider", () => {
  it("counts the dialogs opened by controllers below it", () => {
    // Arrange
    const { result } = renderHook(
      () => ({ ctrl: useDialogCtrl<void>(), count: useOpenDialogCount(), anyOpen: useIsAnyDialogOpen() }),
      { wrapper: ({ children }) => <DialogCtrlProvider>{children}</DialogCtrlProvider> },
    )

    // Act
    act(() => {
      result.current.ctrl.open()
    })

    // Assert
    expect(result.current.count).toBe(1)
    expect(result.current.anyOpen).toBe(true)

    // Act
    act(() => {
      result.current.ctrl.close()
    })

    // Assert
    expect(result.current.count).toBe(0)
    expect(result.current.anyOpen).toBe(false)
  })

  it("calls the configured callbacks as dialogs open and close", () => {
    // Arrange
    const onDialogOpened = vi.fn()
    const onDialogClosed = vi.fn()
    const { result } = renderHook(() => useDialogCtrl<void>(), {
      wrapper: ({ children }) => (
        <DialogCtrlProvider onDialogOpened={onDialogOpened} onDialogClosed={onDialogClosed}>{children}</DialogCtrlProvider>
      ),
    })

    // Act
    act(() => {
      result.current.open()
      result.current.close()
    })

    // Assert
    expect(onDialogOpened).toHaveBeenCalledOnce()
    expect(onDialogClosed).toHaveBeenCalledOnce()
  })

  it("calls onAllDialogsClosed only when the last open dialog closes", () => {
    // Arrange
    const events: string[] = []
    const { result } = renderHook(
      () => ({ first: useDialogCtrl<void>(), second: useDialogCtrl<void>() }),
      {
        wrapper: ({ children }) => (
          <DialogCtrlProvider
            onDialogClosed={() => events.push("closed")}
            onAllDialogsClosed={() => events.push("all closed")}
          >
            {children}
          </DialogCtrlProvider>
        ),
      },
    )
    act(() => {
      result.current.first.open()
      result.current.second.open()
    })

    // Act
    act(() => result.current.first.close())
    const eventsAfterFirstClose = [...events]
    act(() => result.current.second.close())

    // Assert
    expect(eventsAfterFirstClose).toEqual(["closed"])
    expect(events).toEqual(["closed", "closed", "all closed"])
  })

  it("calls onAllDialogsClosed when the owner unmounts with a dialog still open", () => {
    // Arrange
    const onAllDialogsClosed = vi.fn()
    const { result, unmount } = renderHook(() => useDialogCtrl<void>(), {
      wrapper: ({ children }) => <DialogCtrlProvider onAllDialogsClosed={onAllDialogsClosed}>{children}</DialogCtrlProvider>,
    })
    act(() => {
      result.current.open()
    })

    // Act
    unmount()

    // Assert
    expect(onAllDialogsClosed).toHaveBeenCalledOnce()
  })

  it("keeps separate providers' counts apart", () => {
    // Arrange
    const first = renderHook(() => ({ ctrl: useDialogCtrl<void>(), count: useOpenDialogCount() }), {
      wrapper: ({ children }) => <DialogCtrlProvider>{children}</DialogCtrlProvider>,
    })
    const second = renderHook(() => useOpenDialogCount(), {
      wrapper: ({ children }) => <DialogCtrlProvider>{children}</DialogCtrlProvider>,
    })

    // Act
    act(() => {
      first.result.current.ctrl.open()
    })

    // Assert
    expect(first.result.current.count).toBe(1)
    expect(second.result.current).toBe(0)
  })
})

describe("useDialog outlet", () => {
  function Opener() {
    const dialog = useDialog<void>(() => <span>content</span>)
    return (
      <>
        <button onClick={() => dialog.open()}>open</button>
        {dialog.outlet}
      </>
    )
  }

  function OpenCount() {
    return <output>{useOpenDialogCount()}</output>
  }

  const renderApp = (showOpener: boolean) => (
    <DialogCtrlProvider>
      <OpenCount />
      {showOpener && <Opener />}
    </DialogCtrlProvider>
  )

  it("stops counting an open dialog when the component that rendered the outlet unmounts", async () => {
    // Arrange
    const { rerender } = render(renderApp(true))
    await act(() => {
      screen.getByRole("button", { name: "open" }).click()
    })
    expect(screen.getByRole("status").textContent).toBe("1")

    // Act
    rerender(renderApp(false))

    // Assert
    expect(screen.getByRole("status").textContent).toBe("0")
  })
})
