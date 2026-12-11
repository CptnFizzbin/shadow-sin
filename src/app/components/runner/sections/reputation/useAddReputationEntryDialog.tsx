import { useDialog } from "#ui/dialog/useDialog.tsx"

import { ReputationEntryForm } from "./reputationEntryForm.tsx"

export const useAddReputationEntryDialog = () => useDialog<void>((ctrl) => <ReputationEntryForm ctrl={ctrl} mode="create" />)
