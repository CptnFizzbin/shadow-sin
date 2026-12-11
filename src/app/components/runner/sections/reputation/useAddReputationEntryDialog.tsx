import { useDialog } from "@cptn-fizzbin/dialog-ctrl"

import { ReputationEntryForm } from "./reputationEntryForm.tsx"

export const useAddReputationEntryDialog = () => useDialog<void>((ctrl) => <ReputationEntryForm ctrl={ctrl} mode="create" />)
