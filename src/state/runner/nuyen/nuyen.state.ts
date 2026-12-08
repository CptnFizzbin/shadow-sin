import { createReducer } from "@reduxjs/toolkit"

import type { LoanData } from "#data/finances/loanData.ts"
import { calculateMonthlyInterest } from "#data/finances/loanData.ts"
import type { NuyenLedgerStamp } from "#data/finances/nuyenLedgerEntry.ts"
import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"
import type { RunnerData } from "#data/runner/runnerData.ts"
import { sellItem } from "#state/runner/items/items.actions.ts"
import { buyKarma, sellKarma } from "#state/runner/karma/karma.actions.ts"
import { prepayLifestyle } from "#state/runner/lifestyle/lifestyle.actions.ts"

import {
  addLoan,
  applyInterestToLoan,
  depositNuyen,
  recordLoanEntry,
  removeLoan,
  setNuyenAmount,
  updateLoan,
  withdrawNuyen,
} from "./nuyen.actions.ts"
import { createNuyenLedgerEntry } from "./nuyenLedger.ts"

type NuyenState = RunnerData["nuyen"]

const initialState: NuyenState = {
  current: 0,
  loans: [],
  ledger: [],
}

function recordOnNuyen(
  state: NuyenState,
  stamp: NuyenLedgerStamp,
  action: NuyenLedgerAction,
  amount: number,
  memo?: string,
) {
  const entry = createNuyenLedgerEntry(stamp, state.current, action, amount, memo)
  state.current = entry.balance
  state.ledger.push(entry)
}

function recordOnLoan(
  loan: LoanData,
  stamp: NuyenLedgerStamp,
  action: NuyenLedgerAction,
  amount: number,
  memo?: string,
) {
  const entry = createNuyenLedgerEntry(stamp, loan.amount, action, amount, memo)
  loan.amount = entry.balance
  loan.ledger.push(entry)
}

interface LinkedLoanWrite {
  action: NuyenLedgerAction
  amount: number
  memo?: string
  linkedToNuyen: boolean
  nuyenStamp: NuyenLedgerStamp
}

/** The Runner's side of a linked borrow or repay: borrowed nuyen arrives, repaid nuyen leaves. */
function recordLinkedNuyenEntry(state: NuyenState, loan: LoanData, write: LinkedLoanWrite) {
  if (!write.linkedToNuyen) return
  const suffix = write.memo ? `: ${write.memo}` : ""
  if (write.action === NuyenLedgerAction.borrow) {
    recordOnNuyen(state, write.nuyenStamp, NuyenLedgerAction.deposit, write.amount, `Borrowed from ${loan.lender}${suffix}`)
  } else if (write.action === NuyenLedgerAction.repay) {
    recordOnNuyen(state, write.nuyenStamp, NuyenLedgerAction.withdraw, write.amount, `Repaid ${loan.lender}${suffix}`)
  }
}

const pluralMonths = (months: number) => (months === 1 ? "1 month" : `${months} months`)

export const nuyenReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setNuyenAmount, (state, { payload }) => {
      recordOnNuyen(state, payload.stamp, NuyenLedgerAction.set, payload.amount, payload.memo)
    })
    .addCase(depositNuyen, (state, { payload }) => {
      recordOnNuyen(state, payload.stamp, NuyenLedgerAction.deposit, payload.amount, payload.memo)
    })
    .addCase(withdrawNuyen, (state, { payload }) => {
      recordOnNuyen(state, payload.stamp, NuyenLedgerAction.withdraw, payload.amount, payload.memo)
    })
    .addCase(buyKarma, (state, { payload: { nuyenCost, entry, nuyenStamp } }) => {
      recordOnNuyen(state, nuyenStamp, NuyenLedgerAction.withdraw, nuyenCost, entry.description)
    })
    .addCase(sellKarma, (state, { payload: { nuyenGain, entry, nuyenStamp } }) => {
      recordOnNuyen(state, nuyenStamp, NuyenLedgerAction.deposit, nuyenGain, entry.description)
    })
    .addCase(sellItem, (state, { payload }) => {
      recordOnNuyen(state, payload.stamp, NuyenLedgerAction.deposit, payload.salePrice, payload.memo)
    })
    .addCase(prepayLifestyle, (state, { payload }) => {
      const memo = `Prepaid ${pluralMonths(payload.months)} of lifestyle`
      recordOnNuyen(state, payload.stamp, NuyenLedgerAction.withdraw, payload.nuyenCost, memo)
    })
    .addCase(addLoan, (state, { payload }) => {
      const loan: LoanData = {
        id: payload.id,
        lender: payload.lender,
        amount: 0,
        interestRate: payload.interestRate,
        notes: payload.notes,
        ledger: [],
      }
      recordOnLoan(loan, payload.stamp, NuyenLedgerAction.borrow, payload.amount, payload.memo)
      state.loans.push(loan)
      recordLinkedNuyenEntry(state, loan, { ...payload, action: NuyenLedgerAction.borrow })
    })
    .addCase(recordLoanEntry, (state, { payload }) => {
      const loan = state.loans.find((l) => l.id === payload.loanId)
      if (!loan) return
      recordOnLoan(loan, payload.stamp, payload.action, payload.amount, payload.memo)
      recordLinkedNuyenEntry(state, loan, payload)
    })
    .addCase(updateLoan, (state, { payload }) => {
      const loan = state.loans.find((l) => l.id === payload.id)
      if (!loan) return
      loan.lender = payload.lender
      loan.interestRate = payload.interestRate
      loan.notes = payload.notes
    })
    .addCase(removeLoan, (state, action) => {
      state.loans = state.loans.filter((l) => l.id !== action.payload)
    })
    .addCase(applyInterestToLoan, (state, { payload }) => {
      const loan = state.loans.find((l) => l.id === payload.loanId)
      if (!loan || loan.interestRate <= 0) return
      recordOnLoan(loan, payload.stamp, NuyenLedgerAction.interest, calculateMonthlyInterest(loan), `Monthly interest (${loan.interestRate}%)`)
    })
})
