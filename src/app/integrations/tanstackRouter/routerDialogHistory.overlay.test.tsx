import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router"
import { fireEvent, render, screen } from "@testing-library/react"
import type { FC } from "react"
import { describe, expect, it } from "vitest"

import { isAnyOverlayOpen } from "#common/overlay/openOverlayTracker.ts"
import { useDialogCtrl } from "@cptn-fizzbin/dialog-ctrl"

import { RouterDialogHistoryProvider } from "./routerDialogHistory.tsx"

const Opener: FC = () => {
  const ctrl = useDialogCtrl<void>()
  return (
    <>
      <button onClick={() => void ctrl.open()}>open dialog</button>
      <button onClick={() => ctrl.close()}>close dialog</button>
    </>
  )
}

describe("RouterDialogHistoryProvider overlay tracking", () => {
  it("counts an open dialog in the app-wide overlay tracker until it closes", async () => {
    // Arrange
    const RootComponent = () => (
      <RouterDialogHistoryProvider>
        <Opener />
      </RouterDialogHistoryProvider>
    )
    const router = createRouter({
      routeTree: createRootRoute({ component: RootComponent }),
      history: createMemoryHistory({ initialEntries: ["/"] }),
    })
    render(<RouterProvider router={router} />)
    const openButton = await screen.findByRole("button", { name: "open dialog" })

    // Act
    fireEvent.click(openButton)
    const openWhileDialogOpen = isAnyOverlayOpen()
    fireEvent.click(screen.getByRole("button", { name: "close dialog" }))

    // Assert
    expect(openWhileDialogOpen).toBe(true)
    expect(isAnyOverlayOpen()).toBe(false)
  })
})
