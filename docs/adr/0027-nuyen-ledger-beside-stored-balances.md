# Nuyen and Loan ledgers sit beside stored balances

**Status:** accepted

The Finances screens show a history for the Runner's Nuyen and for each Loan. We keep each balance stored as it was
and add an append-only ledger beside it; every write that changes a balance also appends an entry that snapshots the
balance it left behind. Many writers move Nuyen (gear purchases, sales, karma trades, lifestyle prepayment, Credsticks,
End of Month), and every reader of the balance keeps working unchanged, while the ledger only has to stay in step at
the write.

Existing Runners migrate to an "Opening balance" Set balance entry for every non-zero balance, so a ledger always
explains the balance it sits beside. A zero balance starts with an empty ledger.

## Considered Options

- **Derive each balance by summing its ledger.** Rejected: one source of truth, but every reader would sum the
  history, and a Set balance correction would have to be special-cased in the sum.
- **Migrate to an empty ledger and leave the existing balance unexplained.** Rejected: the first entry's balance
  would not follow from anything the Player can see.
- **Stored balance plus a ledger with balance snapshots** ✅ — readers are untouched, and each entry shows the
  balance at the time even after a later correction.

## Consequences

- A write that changes a balance without appending an entry leaves the ledger out of step. Each such write is a
  reducer case that records its own entry.
- A linked Loan borrow or repay is one action, so the Loan and the Runner's Nuyen change together with an entry on
  each ledger.
- Ledgers grow without bound, like the karma ledger.
