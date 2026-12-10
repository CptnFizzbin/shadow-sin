import DownloadIcon from "@mui/icons-material/Download"
import Button from "@mui/material/Button"
import type { FC } from "react"

import { useExportRunner } from "#state/persistence/useExportRunner.ts"

export const ExportRunnerButton: FC = () => {
  const exportRunner = useExportRunner()

  return (
    <Button
      variant="outlined"
      color="info"
      size="small"
      startIcon={<DownloadIcon />}
      onClick={exportRunner}
    >
      Export
    </Button>
  )
}
