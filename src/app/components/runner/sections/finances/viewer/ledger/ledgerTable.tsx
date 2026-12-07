import Stack from "@mui/material/Stack"
import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableHead from "@mui/material/TableHead"
import TableRow from "@mui/material/TableRow"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import type { NuyenLedgerEntry } from "#data/finances/nuyenLedgerEntry.ts"
import { NuyenLedgerAction } from "#data/finances/nuyenLedgerEntry.ts"
import { formatNuyen } from "#forms/nuyen/nuyen.tsx"

import { nuyenLedgerActionColor, nuyenLedgerActionLabel } from "./nuyenLedgerActionDisplay.ts"

interface LedgerTableProps {
  /** The account's entries, oldest first. */
  entries: NuyenLedgerEntry[]
}

const formatChange = (entry: NuyenLedgerEntry) => {
  if (entry.action === NuyenLedgerAction.set) return `= ${formatNuyen(entry.balance)}`
  return entry.change < 0 ? `−${formatNuyen(-entry.change)}` : `+${formatNuyen(entry.change)}`
}

/** One account's ledger, newest entry first. */
export const LedgerTable: FC<LedgerTableProps> = ({ entries }) => {
  if (entries.length === 0) {
    return (
      <Typography sx={{ color: "text.secondary", fontStyle: "italic", textAlign: "center", padding: 2 }}>
        No entries yet
      </Typography>
    )
  }

  return (
    <Table size="small" aria-label="Ledger">
      <TableHead>
        <TableRow>
          <TableCell>Entry</TableCell>
          <TableCell align="right">Change</TableCell>
          <TableCell align="right">Balance</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {entries.toReversed().map((entry) => {
          const color = `${nuyenLedgerActionColor[entry.action]}.main`
          const label = nuyenLedgerActionLabel[entry.action]
          return (
            <TableRow key={entry.id}>
              <TableCell sx={{ maxWidth: 0, width: "100%" }}>
                <Stack sx={{ gap: 0 }}>
                  <Typography noWrap title={entry.memo}>{entry.memo ?? label}</Typography>
                  <Typography variant="caption" sx={{ color }}>{label}</Typography>
                </Stack>
              </TableCell>
              <TableCell align="right" sx={{ color, whiteSpace: "nowrap" }}>{formatChange(entry)}</TableCell>
              <TableCell align="right" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                {formatNuyen(entry.balance)}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
