import { describe, expect, it } from "vitest"

import { DialogCtrl } from "./dialogCtrl.ts"
import { addDialogLifecycleListener } from "./dialogLifecycle.ts"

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

describe("DialogCtrl lifecycle notifications", () => {
  const listenForEvents = () => {
    const events: string[] = []
    const unsubscribe = addDialogLifecycleListener({
      onOpened: () => events.push("opened"),
      onClosed: () => events.push("closed"),
    })
    return { events, unsubscribe }
  }

  it("notifies listeners when a dialog opens and again when it closes", () => {
    // Arrange
    const { events, unsubscribe } = listenForEvents()
    const ctrl = new DialogCtrl<void>()

    // Act
    ctrl.open()
    ctrl.close()
    unsubscribe()

    // Assert
    expect(events).toEqual(["opened", "closed"])
  })

  it("does not notify again when open() or close() repeats without a state change", () => {
    // Arrange
    const { events, unsubscribe } = listenForEvents()
    const ctrl = new DialogCtrl<void>()

    // Act
    ctrl.open()
    ctrl.open()
    ctrl.close()
    ctrl.close()
    unsubscribe()

    // Assert
    expect(events).toEqual(["opened", "closed"])
  })

  it("dispose() reports a dialog left open as closed", () => {
    // Arrange
    const { events, unsubscribe } = listenForEvents()
    const ctrl = new DialogCtrl<void>()
    ctrl.open()

    // Act
    ctrl.dispose()
    unsubscribe()

    // Assert
    expect(events).toEqual(["opened", "closed"])
  })

  it("dispose() reports nothing for a dialog that is already closed", () => {
    // Arrange
    const { events, unsubscribe } = listenForEvents()
    const ctrl = new DialogCtrl<void>()
    ctrl.open()
    ctrl.close()

    // Act
    ctrl.dispose()
    unsubscribe()

    // Assert
    expect(events).toEqual(["opened", "closed"])
  })

  it("stops notifying a listener once it unsubscribes", () => {
    // Arrange
    const { events, unsubscribe } = listenForEvents()
    unsubscribe()

    // Act
    new DialogCtrl<void>().open()

    // Assert
    expect(events).toEqual([])
  })
})
