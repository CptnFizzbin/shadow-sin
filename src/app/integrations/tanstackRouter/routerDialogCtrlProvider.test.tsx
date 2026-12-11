import type { RouterHistory } from "@tanstack/react-router"
import {
  createBrowserHistory,
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import { act, fireEvent, render, screen } from "@testing-library/react"
import type { FC } from "react"
import { StrictMode, useState } from "react"
import { describe, expect, it } from "vitest"

import { isAnyOverlayOpen } from "#common/overlay/openOverlayTracker.ts"
import { useCloseOnBrowserBack, useDialogCtrl } from "@cptn-fizzbin/dialog-ctrl"

import { RouterDialogCtrlProvider } from "./routerDialogCtrlProvider.tsx"

function TestDialog() {
  const [open, setOpen] = useState(true)
  useCloseOnBrowserBack(open, () => setOpen(false))
  return (
    <div>
      <span>{open ? "open" : "closed"}</span>
      <button onClick={() => setOpen(false)}>close</button>
    </div>
  )
}

function createTestRouter(Component: FC, history: RouterHistory) {
  const RootComponent = () => (
    <RouterDialogCtrlProvider>
      <Component />
    </RouterDialogCtrlProvider>
  )
  return createRouter({ routeTree: createRootRoute({ component: RootComponent }), history })
}

function renderTestDialog() {
  const history = createMemoryHistory({ initialEntries: ["/"] })
  const router = createTestRouter(TestDialog, history)
  render(<RouterProvider router={router} />)
  return { router, history }
}

describe("RouterDialogCtrlProvider with useCloseOnBrowserBack", () => {
  it("pushes a history entry while open and pops it again on normal close", async () => {
    const { history } = renderTestDialog()
    await act(async () => {})

    // Opening the dialog pushed a new (marked) history entry on top.
    expect(history.length).toBeGreaterThan(1)
    expect((history.location.state as { dialogBackGuard?: boolean }).dialogBackGuard).toBe(true)

    await act(() => {
      fireEvent.click(screen.getByRole("button", { name: "close" }))
    })

    // The pop is deferred by a tick (so a same-tick remount can cancel it
    // instead of racing it — see useCloseOnBrowserBack.ts), so wait for it.
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    // Closing by another means (not the back button) steps back off that
    // entry again rather than leaving it in history.
    expect(screen.getByText("closed")).toBeTruthy()
    expect((history.location.state as { dialogBackGuard?: boolean }).dialogBackGuard).toBeUndefined()
  })

  it("closes the dialog when the browser back button is pressed", async () => {
    const { router } = renderTestDialog()
    await act(async () => {})

    expect(screen.getByText("open")).toBeTruthy()

    await act(() => {
      router.history.back()
    })

    expect(screen.getByText("closed")).toBeTruthy()
  })

  it("does not intercept back when onClose is undefined", async () => {
    function NonDismissableDialog() {
      useCloseOnBrowserBack(true, undefined)
      return <span>open</span>
    }

    const history = createMemoryHistory({ initialEntries: ["/"] })
    const router = createTestRouter(NonDismissableDialog, history)
    render(<RouterProvider router={router} />)
    await act(async () => {})

    expect(history.length).toBe(1)
  })

  it("survives a same-tick unmount/remount (React StrictMode) without cascading back navigation", async () => {
    // StrictMode synchronously mounts, cleans up, and remounts every effect
    // once in dev. This only reproduces the original bug against a real
    // browser history: it batches pushState onto a microtask while back()
    // navigates immediately, so it's the combination that raced — a memory
    // history's push/back are both synchronous and wouldn't race here.
    window.history.pushState(null, "", "/three")
    const history = createBrowserHistory({ window })
    const router = createTestRouter(TestDialog, history)
    render(
      <StrictMode>
        <RouterProvider router={router} />
      </StrictMode>,
    )
    await act(async () => {})
    // Let any deferred pop from the StrictMode "practice" unmount resolve.
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect(screen.getByText("open")).toBeTruthy()
    // Exactly one guard entry on top of the real route history — not walked
    // back through earlier real navigation.
    expect(history.location.pathname).toBe("/three")
    expect((history.location.state as { dialogBackGuard?: boolean }).dialogBackGuard).toBe(true)

    await act(() => {
      fireEvent.click(screen.getByRole("button", { name: "close" }))
    })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    // Closing steps back exactly one entry, landing on the real prior page.
    expect(screen.getByText("closed")).toBeTruthy()
    expect(history.location.pathname).toBe("/three")
    expect((history.location.state as { dialogBackGuard?: boolean }).dialogBackGuard).toBeUndefined()
  })

  it("a dialog opened as another closes keeps its own guard entry", async () => {
    // Arrange — closing one dialog and opening the next in the same tick, as an action list does
    // when a picked action opens its own dialog.
    function ChainedDialogs() {
      const [first, setFirst] = useState(true)
      const [second, setSecond] = useState(false)
      useCloseOnBrowserBack(first, () => setFirst(false))
      useCloseOnBrowserBack(second, () => setSecond(false))
      return (
        <div>
          <span>{second ? "second open" : "second closed"}</span>
          <button
            onClick={() => {
              setFirst(false)
              setSecond(true)
            }}
          >
            next
          </button>
        </div>
      )
    }
    const history = createMemoryHistory({ initialEntries: ["/"] })
    const router = createTestRouter(ChainedDialogs, history)
    render(<RouterProvider router={router} />)
    await act(async () => {})

    // Act
    await act(() => {
      fireEvent.click(screen.getByRole("button", { name: "next" }))
    })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    // Assert — the first dialog's pop didn't close the second, which owns the one guard entry.
    expect(screen.getByText("second open")).toBeTruthy()
    expect(history.length).toBe(2)
  })
  describe("with a dialog nested inside another", () => {
    function NestedDialogs() {
      const [outer, setOuter] = useState(true)
      const [inner, setInner] = useState(false)
      useCloseOnBrowserBack(outer, () => setOuter(false))
      useCloseOnBrowserBack(inner, () => setInner(false))
      return (
        <div>
          <span>{outer ? "outer open" : "outer closed"}</span>
          <span>{inner ? "inner open" : "inner closed"}</span>
          <button onClick={() => setInner(true)}>open inner</button>
          <button onClick={() => setInner(false)}>close inner</button>
        </div>
      )
    }

    const renderNestedDialogs = async (history: RouterHistory) => {
      const router = createTestRouter(NestedDialogs, history)
      render(<RouterProvider router={router} />)
      await act(async () => {})
      await act(() => {
        fireEvent.click(screen.getByRole("button", { name: "open inner" }))
      })
      return router
    }

    it("closing the inner dialog leaves the outer one open", async () => {
      // Arrange
      const history = createMemoryHistory({ initialEntries: ["/"] })
      await renderNestedDialogs(history)

      // Act
      await act(() => {
        fireEvent.click(screen.getByRole("button", { name: "close inner" }))
      })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      // Assert
      expect(screen.getByText("inner closed")).toBeTruthy()
      expect(screen.getByText("outer open")).toBeTruthy()
      expect(history.location.state).toMatchObject({ dialogBackGuard: true })
    })

    it("closing the inner dialog leaves the outer one open on a browser history", async () => {
      // Arrange — a browser history reports back navigations asynchronously, from `popstate`.
      window.history.pushState(null, "", "/nested")
      const history = createBrowserHistory({ window })
      await renderNestedDialogs(history)

      // Act
      await act(() => {
        fireEvent.click(screen.getByRole("button", { name: "close inner" }))
      })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      // Assert
      expect(screen.getByText("inner closed")).toBeTruthy()
      expect(screen.getByText("outer open")).toBeTruthy()
      expect(history.location.state).toMatchObject({ dialogBackGuard: true })
    })

    it("the back button closes only the inner dialog", async () => {
      // Arrange
      const history = createMemoryHistory({ initialEntries: ["/"] })
      const router = await renderNestedDialogs(history)

      // Act
      await act(() => {
        router.history.back()
      })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      // Assert
      expect(screen.getByText("inner closed")).toBeTruthy()
      expect(screen.getByText("outer open")).toBeTruthy()
    })

    it("a second back press closes the outer dialog", async () => {
      // Arrange
      const history = createMemoryHistory({ initialEntries: ["/"] })
      const router = await renderNestedDialogs(history)
      await act(() => {
        router.history.back()
      })

      // Act
      await act(() => {
        router.history.back()
      })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      // Assert
      expect(screen.getByText("outer closed")).toBeTruthy()
      expect(history.location.state).not.toMatchObject({ dialogBackGuard: true })
    })
  })
})

describe("RouterDialogCtrlProvider overlay tracking", () => {
  it("counts an open dialog in the app-wide overlay tracker until it closes", async () => {
    // Arrange
    const Opener: FC = () => {
      const ctrl = useDialogCtrl<void>()
      return (
        <>
          <button onClick={() => void ctrl.open()}>open dialog</button>
          <button onClick={() => ctrl.close()}>close dialog</button>
        </>
      )
    }
    const router = createTestRouter(Opener, createMemoryHistory({ initialEntries: ["/"] }))
    render(<RouterProvider router={router} />)
    await act(async () => {})

    // Act
    fireEvent.click(screen.getByRole("button", { name: "open dialog" }))
    const openWhileDialogOpen = isAnyOverlayOpen()
    fireEvent.click(screen.getByRole("button", { name: "close dialog" }))

    // Assert
    expect(openWhileDialogOpen).toBe(true)
    expect(isAnyOverlayOpen()).toBe(false)
  })
})
