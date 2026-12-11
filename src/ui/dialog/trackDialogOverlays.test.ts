import { describe, expect, it } from "vitest"

import { isAnyOverlayOpen } from "#common/overlay/openOverlayTracker.ts"
import { DialogCtrl } from "@cptn-fizzbin/dialog-ctrl"

import { trackDialogOverlays } from "./trackDialogOverlays.ts"

describe("trackDialogOverlays", () => {
  it("marks an overlay open while a dialog is open and clears it on close", () => {
    // Arrange
    const stopTracking = trackDialogOverlays()
    const ctrl = new DialogCtrl<void>()

    // Act
    ctrl.open()
    const openWhileDialogOpen = isAnyOverlayOpen()
    ctrl.close()
    const openAfterClose = isAnyOverlayOpen()
    stopTracking()

    // Assert
    expect(openWhileDialogOpen).toBe(true)
    expect(openAfterClose).toBe(false)
  })

  it("clears the overlay when a dialog left open is disposed", () => {
    // Arrange
    const stopTracking = trackDialogOverlays()
    const ctrl = new DialogCtrl<void>()
    ctrl.open()

    // Act
    ctrl.dispose()
    const openAfterDispose = isAnyOverlayOpen()
    stopTracking()

    // Assert
    expect(openAfterDispose).toBe(false)
  })
})
