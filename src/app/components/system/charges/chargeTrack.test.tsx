import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { ThemeWrapper } from "#testUtils/renderUtils.tsx"

import { ChargeTrack } from "./chargeTrack.tsx"

describe("ChargeTrack", () => {
  it("shows the label with the charges remaining", () => {
    // Arrange
    const charges = { max: 3, used: 1, label: "Boosts" }

    // Act
    render(<ChargeTrack charges={charges} onChange={vi.fn()} />, { wrapper: ThemeWrapper })

    // Assert
    expect(screen.getByText("Boosts 2/3")).toBeDefined()
  })

  it("reads \"Charges\" without a label", () => {
    // Arrange
    const charges = { max: 2, used: 0 }

    // Act
    render(<ChargeTrack charges={charges} onChange={vi.fn()} />, { wrapper: ThemeWrapper })

    // Assert
    expect(screen.getByText("Charges 2/2")).toBeDefined()
  })

  it("spends a charge when the last remaining box is tapped", () => {
    // Arrange
    const onChange = vi.fn()
    render(<ChargeTrack charges={{ max: 3, used: 1 }} onChange={onChange} />, { wrapper: ThemeWrapper })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Charges 2" }))

    // Assert
    expect(onChange).toHaveBeenCalledWith(2)
  })

  it("refills up to an empty box when it is tapped", () => {
    // Arrange
    const onChange = vi.fn()
    render(<ChargeTrack charges={{ max: 3, used: 3 }} onChange={onChange} />, { wrapper: ThemeWrapper })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Charges 3" }))

    // Assert
    expect(onChange).toHaveBeenCalledWith(0)
  })

  it("shows a large track as a counter", () => {
    // Arrange
    const charges = { max: 20, used: 5, label: "Rounds" }

    // Act
    render(<ChargeTrack charges={charges} onChange={vi.fn()} />, { wrapper: ThemeWrapper })

    // Assert
    expect(screen.getByText("15/20")).toBeDefined()
    expect(screen.getAllByRole("button")).toHaveLength(2)
  })

  it("spends one charge from the counter", () => {
    // Arrange
    const onChange = vi.fn()
    render(<ChargeTrack charges={{ max: 20, used: 5 }} onChange={onChange} />, { wrapper: ThemeWrapper })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Spend one of Charges" }))

    // Assert
    expect(onChange).toHaveBeenCalledWith(6)
  })

  it("restores one charge from the counter", () => {
    // Arrange
    const onChange = vi.fn()
    render(<ChargeTrack charges={{ max: 20, used: 5 }} onChange={onChange} />, { wrapper: ThemeWrapper })

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Restore one of Charges" }))

    // Assert
    expect(onChange).toHaveBeenCalledWith(4)
  })
})
