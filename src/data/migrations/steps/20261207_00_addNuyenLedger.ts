import { produce } from "immer"

import type { CharacterMigration } from "#data/migrations/characterMigration.ts"

interface MigratingLedgerEntry {
  id: string
  timestamp: string
  action: "set"
  change: number
  balance: number
  memo: string
}

interface MigratingLoan {
  amount?: number
  ledger?: MigratingLedgerEntry[]
}

/** The ledger for a balance the Runner already had: one entry explaining it, or none for a zero balance. */
const openingLedger = (balance: number): MigratingLedgerEntry[] => {
  if (balance === 0) return []
  return [{
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    action: "set",
    change: balance,
    balance,
    memo: "Opening balance",
  }]
}

/**
 * Give the Runner's Nuyen and each Loan a ledger. A non-zero balance starts its ledger with one "Opening balance"
 * entry that sets it; a zero balance starts with an empty ledger. A ledger that already exists is kept.
 */
const migration: CharacterMigration<{
  nuyen?: {
    current?: number
    loans?: MigratingLoan[]
    ledger?: MigratingLedgerEntry[]
  }
}> = {
  timestamp: "2026-12-07T21:20:00Z",
  up: (character) => {
    return produce(character, (draft) => {
      if (!draft.nuyen) return
      draft.nuyen.ledger ??= openingLedger(draft.nuyen.current ?? 0)
      for (const loan of draft.nuyen.loans ?? []) {
        loan.ledger ??= openingLedger(loan.amount ?? 0)
      }
    })
  },
}

export default migration
