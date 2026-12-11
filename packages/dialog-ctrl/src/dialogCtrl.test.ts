import { describe, expect, it } from "vitest"

import { DialogCtrl } from "./dialogCtrl.ts"
import { DialogManager } from "./dialogManager.tsx"

describe.concurrent("DialogCtrl", () => {
  it("result() resolves with the value passed to close()", async () => {
    const ctrl = new DialogCtrl<string>()

    ctrl.close("hello")

    await expect(ctrl.result()).resolves.toBe("hello")
  })

  it("result() resolves with undefined when close() is called with no arguments", async () => {
    const ctrl = new DialogCtrl<string>()

    ctrl.close()

    await expect(ctrl.result()).resolves.toBeUndefined()
  })

  it("sets store.open to true on open() and false on close()", () => {
    const ctrl = new DialogCtrl<number>()

    ctrl.open()
    expect(ctrl.store.getState().open).toBe(true)

    ctrl.close(42)
    expect(ctrl.store.getState().open).toBe(false)
  })

  it("notifies store subscribers when the open state changes, but not on a redundant close()", () => {
    // Arrange
    const ctrl = new DialogCtrl<void>()
    const notifiedOpenStates: boolean[] = []
    ctrl.store.subscribe(() => notifiedOpenStates.push(ctrl.store.getState().open))

    // Act
    ctrl.open()
    ctrl.close()
    ctrl.close()

    // Assert
    expect(notifiedOpenStates).toEqual([true, false])
  })

  it("result() resolves only once even if close() is called multiple times", async () => {
    const ctrl = new DialogCtrl<string>()

    ctrl.close("first")
    ctrl.close("second")

    await expect(ctrl.result()).resolves.toBe("first")
  })

  it("result() resolves with the value stored by save() when close() is called without a value", async () => {
    const ctrl = new DialogCtrl<string>()

    ctrl.save("saved")
    ctrl.close()

    await expect(ctrl.result()).resolves.toBe("saved")
  })

  it("save() followed by close(value) uses the explicit close value", async () => {
    const ctrl = new DialogCtrl<string>()

    ctrl.save("from-save")
    ctrl.close("from-close")

    await expect(ctrl.result()).resolves.toBe("from-close")
  })

  it("calling close() after close() is already called is a safe no-op", async () => {
    const ctrl = new DialogCtrl<string>()
    ctrl.save("first")
    ctrl.close()

    ctrl.close()

    await expect(ctrl.result()).resolves.toBe("first")
    expect(ctrl.store.getState().open).toBe(false)
  })

  it("calling open() again before a previous open() resolves does not hang the first caller", async () => {
    const ctrl = new DialogCtrl<string>()

    const first = ctrl.open()
    const second = ctrl.open()

    ctrl.close("second-result")

    await expect(first).resolves.toBeUndefined()
    await expect(second).resolves.toBe("second-result")
  })
})

describe("DialogCtrl reporting to a DialogManager", () => {
  const trackedManager = () => {
    const events: string[] = []
    const manager = new DialogManager({
      onDialogOpened: () => events.push("opened"),
      onDialogClosed: () => events.push("closed"),
    })
    return { manager, events }
  }

  it("counts a dialog as open from open() until close(), calling the configured callbacks", () => {
    // Arrange
    const { manager, events } = trackedManager()
    const ctrl = new DialogCtrl<void>(manager)

    // Act
    ctrl.open()
    const countWhileOpen = manager.getOpenCount()
    ctrl.close()

    // Assert
    expect(countWhileOpen).toBe(1)
    expect(manager.getOpenCount()).toBe(0)
    expect(events).toEqual(["opened", "closed"])
  })

  it("counts several open dialogs separately", () => {
    // Arrange
    const { manager } = trackedManager()
    const first = new DialogCtrl<void>(manager)
    const second = new DialogCtrl<void>(manager)

    // Act
    first.open()
    second.open()
    first.close()

    // Assert
    expect(manager.getOpenCount()).toBe(1)
  })

  it("does not report again when open() or close() repeats without a state change", () => {
    // Arrange
    const { manager, events } = trackedManager()
    const ctrl = new DialogCtrl<void>(manager)

    // Act
    ctrl.open()
    ctrl.open()
    ctrl.close()
    ctrl.close()

    // Assert
    expect(events).toEqual(["opened", "closed"])
  })

  it("dispose() stops counting a dialog left open", () => {
    // Arrange
    const { manager, events } = trackedManager()
    const ctrl = new DialogCtrl<void>(manager)
    ctrl.open()

    // Act
    ctrl.dispose()

    // Assert
    expect(manager.getOpenCount()).toBe(0)
    expect(events).toEqual(["opened", "closed"])
  })

  it("dispose() reports nothing for a dialog that is already closed", () => {
    // Arrange
    const { manager, events } = trackedManager()
    const ctrl = new DialogCtrl<void>(manager)
    ctrl.open()
    ctrl.close()

    // Act
    ctrl.dispose()

    // Assert
    expect(events).toEqual(["opened", "closed"])
  })
})
