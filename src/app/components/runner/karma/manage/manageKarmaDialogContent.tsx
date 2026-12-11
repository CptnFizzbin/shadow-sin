import { useTheme } from "@mui/material/styles"
import useMediaQuery from "@mui/material/useMediaQuery"
import type { FC } from "react"

import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"

import { ManageKarmaActions } from "./manageKarmaActions.tsx"
import { ManageKarmaMenu } from "./manageKarmaMenu.tsx"
import { ManageKarmaStepEarn } from "./manageKarmaStep.earn.tsx"
import { ManageKarmaStepEdit } from "./manageKarmaStep.edit.tsx"
import { ManageKarmaStepExchange } from "./manageKarmaStep.exchange.tsx"
import { ManageKarmaStepSpend } from "./manageKarmaStep.spend.tsx"
import { ManageKarmaTitle } from "./manageKarmaTitle.tsx"
import { ManageKarmaStep, ManageKarmaWorkflow, useManageKarmaWorkflow } from "./manageKarmaWorkflow.ts"

/** Must render under `ManageKarmaWorkflow.Provider` and `SpendKarmaDialogProvider`. */
export const ManageKarmaDialogContent: FC<ControlledDialogProps> = ({ ctrl }) => {
  const theme = useTheme()
  const isNarrowViewport = useMediaQuery(theme.breakpoints.down("sm"))
  const workflow = useManageKarmaWorkflow()
  const isOnMenu = workflow.currentStep === ManageKarmaStep.Menu

  return (
    <ControlledDialog
      ctrl={ctrl}
      maxWidth="sm"
      // Only Spend Karma's long category lists need the whole screen on a phone.
      fullScreen={isNarrowViewport && workflow.currentStep === ManageKarmaStep.Spend}
      // Backdrop/Escape close only on the menu, so a half-filled step isn't lost by a stray click.
      onClose={isOnMenu ? undefined : false}
    >
      <Dialog.Title>
        <ManageKarmaTitle />
      </Dialog.Title>

      <Dialog.Content>
        <ManageKarmaWorkflow.Step step={ManageKarmaStep.Menu}>
          <ManageKarmaMenu />
        </ManageKarmaWorkflow.Step>
        <ManageKarmaWorkflow.Step step={ManageKarmaStep.Earn}>
          <ManageKarmaStepEarn />
        </ManageKarmaWorkflow.Step>
        <ManageKarmaWorkflow.Step step={ManageKarmaStep.Buy}>
          <ManageKarmaStepExchange direction="buy" />
        </ManageKarmaWorkflow.Step>
        <ManageKarmaWorkflow.Step step={ManageKarmaStep.Spend}>
          <ManageKarmaStepSpend />
        </ManageKarmaWorkflow.Step>
        <ManageKarmaWorkflow.Step step={ManageKarmaStep.Sell}>
          <ManageKarmaStepExchange direction="sell" />
        </ManageKarmaWorkflow.Step>
        <ManageKarmaWorkflow.Step step={ManageKarmaStep.Edit}>
          <ManageKarmaStepEdit />
        </ManageKarmaWorkflow.Step>
      </Dialog.Content>

      <Dialog.Actions>
        <ManageKarmaActions ctrl={ctrl} />
      </Dialog.Actions>
    </ControlledDialog>
  )
}
