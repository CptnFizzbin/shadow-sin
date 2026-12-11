import { act, render, screen } from "@testing-library/react"
import { useState } from "react"
import { describe, expect, it } from "vitest"

import { useDialog } from "./useDialog.tsx"

function MountCounter({ onMount }: { onMount: () => void }) {
  useState(onMount)
  return null
}

function Harness({ onMount, onResult }: { onMount: () => void, onResult: (result: string | undefined) => void }) {
  const dialog = useDialog<string, { label: string }>((ctrl, { label }) => (
    <div>
      <MountCounter onMount={onMount} />
      <span>{label}</span>
      <button onClick={() => ctrl.close(label)}>close</button>
    </div>
  ))

  return (
    <>
      <button onClick={async () => onResult(await dialog.open({ label: "first" }))}>open first</button>
      <button onClick={async () => onResult(await dialog.open({ label: "second" }))}>open second</button>
      {dialog.outlet}
    </>
  )
}

describe("useDialog opened twice", () => {
  it("remounts the dialog content and shows the second call's props", async () => {
    // Arrange
    let mounts = 0
    render(<Harness onMount={() => mounts++} onResult={() => {}} />)

    // Act
    await act(() => screen.getByRole("button", { name: "open first" }).click())
    await act(() => screen.getByRole("button", { name: "open second" }).click())

    // Assert
    expect(mounts).toBe(2)
    expect(screen.queryByText("first")).toBeNull()
    expect(screen.getByText("second")).toBeTruthy()
  })

  it("resolves the first open() with undefined and the second with the close value", async () => {
    // Arrange
    const results: (string | undefined)[] = []
    render(<Harness onMount={() => {}} onResult={(result) => results.push(result)} />)
    await act(() => screen.getByRole("button", { name: "open first" }).click())
    await act(() => screen.getByRole("button", { name: "open second" }).click())

    // Act
    await act(() => screen.getByRole("button", { name: "close" }).click())

    // Assert
    expect(results).toEqual([undefined, "second"])
  })
})
