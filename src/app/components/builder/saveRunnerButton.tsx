import Button from "@mui/material/Button"
import { useMutation } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import type { FC } from "react"

import { useAllAlerts } from "#state/builder/alerts/useAllAlerts.ts"
import { useSaveRunner } from "#state/persistence/useSaveRunner.ts"

interface SaveRunnerButtonProps {
  // Character creation enforces build-point validity; editing an existing runner should not
  // be blocked by build-point budget errors that only make sense at creation time.
  requireValid?: boolean
}

export const SaveRunnerButton: FC<SaveRunnerButtonProps> = ({ requireValid = true }) => {
  const navigate = useNavigate()
  const persistRunner = useSaveRunner()

  const saveRunner = useMutation({
    mutationFn: async () => {
      const runnerId = await persistRunner()
      await navigate({ to: "/$runnerId", params: { runnerId } })
    },
  })

  const hasErrors = useAllAlerts().some((status) => status.severity === "error")
  const isValid = !requireValid || !hasErrors

  return (
    <Button
      variant="contained"
      color="primary"
      disabled={!isValid || saveRunner.isPending}
      onClick={() => saveRunner.mutate()}
    >
      Save
    </Button>
  )
}
