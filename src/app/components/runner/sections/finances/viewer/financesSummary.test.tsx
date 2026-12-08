import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { FC, PropsWithChildren } from "react"
import { describe, expect, it } from "vitest"

import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { LoanData } from "#data/finances/loanData.ts"
import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { RunnerStoreProvider } from "#state/runner/runnerStoreProvider.tsx"
import { createRunnerStateStore } from "#state/runnerState.ts"

import { FinancesSummary } from "./financesSummary.tsx"

const fixerLoan: LoanData = {
  id: "00000000-0000-0000-0000-000000000001" as UUID,
  lender: "Fixer",
  amount: 5_000,
  interestRate: 5,
  ledger: [{
    id: "00000000-0000-0000-0000-0000000000a1" as UUID,
    timestamp: "2026-12-01T00:00:00.000Z",
    action: NuyenLedgerAction.borrow,
    change: 5_000,
    balance: 5_000,
    memo: "Cyberdeck advance",
  }],
}

const sharkLoan: LoanData = {
  id: "00000000-0000-0000-0000-000000000002" as UUID,
  lender: "Loan shark",
  amount: 2_500,
  interestRate: 20,
  ledger: [{
    id: "00000000-0000-0000-0000-0000000000b1" as UUID,
    timestamp: "2026-12-02T00:00:00.000Z",
    action: NuyenLedgerAction.borrow,
    change: 2_500,
    balance: 2_500,
    memo: "Bail money",
  }],
}

function renderSummary({ nuyen = 1_000, loans = [] as LoanData[] } = {}) {
  const runnerData = runnerDataFactory({ afterBuild: (data) => {
    data.nuyen.current = nuyen
    data.nuyen.loans = loans
  } })
  const store = createRunnerStateStore({ mode: "viewer", runner: runnerData })

  const Wrapper: FC<PropsWithChildren> = ({ children }) => (
    <RunnerStoreProvider store={store}>{children}</RunnerStoreProvider>
  )

  render(<FinancesSummary />, { wrapper: Wrapper })

  return store
}

const pickOption = (dialog: HTMLElement, field: RegExp, option: string) => {
  fireEvent.mouseDown(within(dialog).getByRole("combobox", { name: field }))
  fireEvent.click(screen.getByRole("option", { name: option }))
}

describe("FinancesSummary", () => {
  it("shows the Runner's nuyen and the total owed on Loans", () => {
    // Arrange / Act
    renderSummary({ nuyen: 1_000, loans: [fixerLoan, sharkLoan] })

    // Assert
    expect(screen.getByRole("button", { name: /nuyen/i }).textContent).toContain("1,000¥")
    expect(screen.getByRole("button", { name: /\d+ loans? ›/i }).textContent).toContain("7,500¥")
    expect(screen.getByRole("button", { name: /\d+ loans? ›/i }).textContent).toContain("2 loans")
  })

  it("deposits nuyen from the Nuyen ledger and lists the entry", async () => {
    // Arrange
    const store = renderSummary({ nuyen: 1_000 })
    fireEvent.click(screen.getByRole("button", { name: /nuyen/i }))
    const dialog = await screen.findByRole("dialog")
    const saveButton = within(dialog).getByRole("button", { name: "Save" })
    expect(saveButton).toHaveProperty("disabled", true)

    // Act
    fireEvent.change(within(dialog).getByLabelText("Amount"), { target: { value: "500" } })
    fireEvent.change(within(dialog).getByLabelText("Memo"), { target: { value: "Run payout" } })
    fireEvent.click(saveButton)

    // Assert
    await waitFor(() => expect(store.getState().runner.nuyen.current).toBe(1_500))
    expect(store.getState().runner.nuyen.ledger).toEqual([
      expect.objectContaining({ action: NuyenLedgerAction.deposit, change: 500, memo: "Run payout" }),
    ])
    expect(within(dialog).getByText("Run payout")).toBeDefined()
    expect(within(dialog).getByText("+500¥")).toBeDefined()
  })

  it("pre-fills Set balance with the current balance", async () => {
    // Arrange
    renderSummary({ nuyen: 1_234 })
    fireEvent.click(screen.getByRole("button", { name: /nuyen/i }))
    const dialog = await screen.findByRole("dialog")

    // Act
    pickOption(dialog, /action/i, "Set balance")

    // Assert
    expect(within(dialog).getByLabelText("New balance")).toHaveProperty("value", "1,234")
  })

  it("opens a Loan from the list and repays it from Nuyen in one write", async () => {
    // Arrange
    const store = renderSummary({ nuyen: 1_000, loans: [fixerLoan] })
    fireEvent.click(screen.getByRole("button", { name: /\d+ loans? ›/i }))
    const dialog = await screen.findByRole("dialog")

    // Act
    fireEvent.click(within(dialog).getByRole("button", { name: /fixer/i }))
    pickOption(dialog, /action/i, "Repay")
    fireEvent.change(within(dialog).getByLabelText("Amount"), { target: { value: "400" } })
    expect(within(dialog).getByLabelText("Pay from Nuyen")).toHaveProperty("checked", true)
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }))

    // Assert
    await waitFor(() => expect(store.getState().runner.nuyen.loans[0].amount).toBe(4_600))
    expect(store.getState().runner.nuyen.current).toBe(600)
    expect(store.getState().runner.nuyen.ledger).toEqual([expect.objectContaining({ memo: "Repaid Fixer" })])
    expect(within(dialog).getByText("−400¥")).toBeDefined()
  })

  it("switches the ledger when another Loan is picked", async () => {
    // Arrange
    renderSummary({ loans: [fixerLoan, sharkLoan] })
    fireEvent.click(screen.getByRole("button", { name: /\d+ loans? ›/i }))
    const dialog = await screen.findByRole("dialog")
    fireEvent.click(within(dialog).getByRole("button", { name: /fixer/i }))
    expect(within(dialog).getByText("Cyberdeck advance")).toBeDefined()

    // Act
    pickOption(dialog, /^loan/i, "Loan shark · 2,500¥")

    // Assert
    expect(await within(dialog).findByText("Bail money")).toBeDefined()
    expect(within(dialog).queryByText("Cyberdeck advance")).toBeNull()
  })

  it("opens a new Loan, depositing the amount borrowed on Nuyen", async () => {
    // Arrange
    const store = renderSummary({ nuyen: 1_000 })
    fireEvent.click(screen.getByRole("button", { name: /\d+ loans? ›/i }))
    const dialog = await screen.findByRole("dialog")

    // Act
    fireEvent.click(within(dialog).getByRole("button", { name: /new loan/i }))
    fireEvent.change(within(dialog).getByLabelText("Amount"), { target: { value: "2000" } })
    expect(within(dialog).getByRole("button", { name: "Save" })).toHaveProperty("disabled", true)
    fireEvent.change(within(dialog).getByLabelText(/lender/i), { target: { value: "Fixer" } })
    fireEvent.change(within(dialog).getByLabelText(/interest %/i), { target: { value: "5" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }))

    // Assert
    await waitFor(() => expect(store.getState().runner.nuyen.loans).toHaveLength(1))
    expect(store.getState().runner.nuyen.loans[0]).toEqual(expect.objectContaining({
      lender: "Fixer",
      amount: 2_000,
      interestRate: 5,
    }))
    expect(store.getState().runner.nuyen.current).toBe(3_000)
  })

  it("edits the picked Loan's details from its ledger", async () => {
    // Arrange
    const store = renderSummary({ loans: [fixerLoan] })
    fireEvent.click(screen.getByRole("button", { name: /\d+ loans? ›/i }))
    const ledgerDialog = await screen.findByRole("dialog")
    fireEvent.click(within(ledgerDialog).getByRole("button", { name: /fixer/i }))

    // Act
    fireEvent.click(within(ledgerDialog).getByRole("button", { name: "Edit loan" }))
    const editDialog = await screen.findByRole("dialog", { name: "Edit Loan" })
    fireEvent.change(within(editDialog).getByLabelText(/^lender/i), { target: { value: "Fence" } })
    fireEvent.click(within(editDialog).getByRole("button", { name: "Save" }))

    // Assert
    await waitFor(() => expect(store.getState().runner.nuyen.loans[0].lender).toBe("Fence"))
    expect(store.getState().runner.nuyen.loans[0].amount).toBe(5_000)
  })

  it("jumps between the Loans list and the Nuyen ledger, and backs out of a Loan to the list", async () => {
    // Arrange
    renderSummary({ nuyen: 1_000, loans: [fixerLoan] })
    fireEvent.click(screen.getByRole("button", { name: /\d+ loans? ›/i }))
    const dialog = await screen.findByRole("dialog")

    // Act
    fireEvent.click(within(dialog).getByRole("button", { name: /fixer/i }))
    fireEvent.click(within(dialog).getByRole("button", { name: "Back" }))

    // Assert
    expect(within(dialog).getByText("Total owed")).toBeDefined()

    // Act
    fireEvent.click(within(dialog).getByRole("button", { name: /nuyen ›/i }))

    // Assert
    expect(within(dialog).getByLabelText("Amount")).toBeDefined()
    expect(within(dialog).getByRole("button", { name: /loans ›/i }).textContent).toContain("5,000¥")
  })
})
