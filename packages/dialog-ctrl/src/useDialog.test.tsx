import { act, render, screen } from "@testing-library/react"
import { useState } from "react"
import { describe, expect, it } from "vitest"

import { DialogAlreadyOpenError } from "./dialogAlreadyOpenError.ts"
import { useDialog } from "./useDialog.tsx"

function MountCounter({ onMount }: { onMount: () => void }) {
  useState(onMount)
  return null
}

function Harness({ onMount, onResult, onError }: {
  onMount: () => void
  onResult: (result: string | undefined) => void
  onError: (error: unknown) => void
}) {
  const dialog = useDialog<string, { label: string }>((ctrl, { label }) => (
    <div>
      <MountCounter onMount={onMount} />
      <span>{label}</span>
      <button onClick={() => ctrl.close(label)}>close</button>
    </div>
  ))

  const openWith = async (label: string) => {
    try {
      onResult(await dialog.open({ label }))
    } catch (error) {
      onError(error)
    }
  }

  return (
    <>
      <button onClick={() => openWith("first")}>open first</button>
      <button onClick={() => openWith("second")}>open second</button>
      {dialog.outlet}
    </>
  )
}

describe("useDialog opened twice", () => {
  it("throws on the second open() and leaves the open dialog's content untouched", async () => {
    // Arrange
    let mounts = 0
    const errors: unknown[] = []
    render(<Harness onMount={() => mounts++} onResult={() => {}} onError={(error) => errors.push(error)} />)
    await act(() => screen.getByRole("button", { name: "open first" }).click())

    // Act
    await act(() => screen.getByRole("button", { name: "open second" }).click())

    // Assert
    expect(errors).toHaveLength(1)
    expect(errors[0]).toBeInstanceOf(DialogAlreadyOpenError)
    expect(mounts).toBe(1)
    expect(screen.getByText("first")).toBeTruthy()
    expect(screen.queryByText("second")).toBeNull()
  })

  it("resolves the first open() with its own close value, not the ignored call's", async () => {
    // Arrange
    const results: (string | undefined)[] = []
    render(<Harness onMount={() => {}} onResult={(result) => results.push(result)} onError={() => {}} />)
    await act(() => screen.getByRole("button", { name: "open first" }).click())
    await act(() => screen.getByRole("button", { name: "open second" }).click())

    // Act
    await act(() => screen.getByRole("button", { name: "close" }).click())

    // Assert
    expect(results).toEqual(["first"])
  })

  it("remounts the content with the new props when reopened after closing", async () => {
    // Arrange
    let mounts = 0
    render(<Harness onMount={() => mounts++} onResult={() => {}} onError={() => {}} />)
    await act(() => screen.getByRole("button", { name: "open first" }).click())
    await act(() => screen.getByRole("button", { name: "close" }).click())

    // Act
    await act(() => screen.getByRole("button", { name: "open second" }).click())

    // Assert
    expect(mounts).toBe(2)
    expect(screen.getByText("second")).toBeTruthy()
  })
})
