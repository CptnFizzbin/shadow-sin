import type { FC } from "react"

import { SpendKarmaDialogProvider } from "#app/components/runner/karma/spendKarmaDialogContext.tsx"
import { KarmaSelectors } from "#state/runner/karma/karma.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { useDialog } from "#ui/dialog/useDialog.tsx"

import { ManageKarmaDialogContent } from "./manageKarmaDialogContent.tsx"
import { createManageKarmaData, ManageKarmaStep, ManageKarmaWorkflow } from "./manageKarmaWorkflow.ts"

/**
 * Wizard for every change to a Runner's karma: opens on a menu of workflows (earn, buy, spend,
 * sell, edit), and each workflow can step back to that menu.
 */
export const ManageKarmaDialog: FC<ControlledDialogProps> = ({ ctrl }) => {
  const karma = useRunnerSelector(KarmaSelectors.select)

  return (
    <ManageKarmaWorkflow.Provider initialStep={ManageKarmaStep.Menu} initialData={createManageKarmaData(karma)}>
      <SpendKarmaDialogProvider>
        <ManageKarmaDialogContent ctrl={ctrl} />
      </SpendKarmaDialogProvider>
    </ManageKarmaWorkflow.Provider>
  )
}

export const useManageKarmaDialog = () => useDialog<void>((ctrl) => <ManageKarmaDialog ctrl={ctrl} />)
