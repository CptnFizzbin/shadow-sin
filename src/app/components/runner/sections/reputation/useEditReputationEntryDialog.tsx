import { useDialog } from "@cptn-fizzbin/dialog-ctrl"

import type { ReputationLedgerEntry } from "#data/reputation/reputationLedgerEntry.ts"

import { ReputationEntryForm } from "./reputationEntryForm.tsx"

export const useEditReputationEntryDialog = () => useDialog<void, { entry: ReputationLedgerEntry }>(
  (ctrl, props) => <ReputationEntryForm ctrl={ctrl} mode="edit" entry={props.entry} />,
)
