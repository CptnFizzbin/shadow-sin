import Checkbox from "@mui/material/Checkbox"
import List from "@mui/material/List"
import ListItem from "@mui/material/ListItem"
import ListItemButton from "@mui/material/ListItemButton"
import ListItemIcon from "@mui/material/ListItemIcon"
import ListItemText from "@mui/material/ListItemText"
import Paper from "@mui/material/Paper"
import Radio from "@mui/material/Radio"
import { RiArrowRightSLine } from "@remixicon/react"
import type { FC } from "react"

import { toArray } from "#common/array/arrayUtils.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import { getTargetOptions } from "#data/gameEffects/gameEffectUtils.ts"
import type { PoolIdNode } from "#rules/gameEffects/poolId.ts"

import { allowsMultipleTargets } from "./effectWizardNavigation.ts"
import { poolIdNodeLabel } from "./poolIdLabels.ts"

interface EffectTargetStepProps {
  effectType: string
  selectedTargets: string[]
  /** The Pool Id tree level on screen; only used by Dice Pool Modifiers. */
  poolIdNodes: PoolIdNode[]
  skillNames: Record<string, string>
  onToggleTarget: (target: string) => void
  onDrillInto: (groupId: string) => void
}

interface TargetRow {
  value: string
  label: string
  isGroup: boolean
}

/** Wizard step 2: the effect's Target(s), as a flat list or, for Dice Pool Modifiers, a drill-down through the Pool Id tree. */
export const EffectTargetStep: FC<EffectTargetStepProps> = ({
  effectType,
  selectedTargets,
  poolIdNodes,
  skillNames,
  onToggleTarget,
  onDrillInto,
}) => {
  const rows: TargetRow[] = effectType === GameEffectType.dicePoolMod
    ? poolIdNodes.map((node) => ({
        value: node.id,
        label: poolIdNodeLabel(node, skillNames),
        isGroup: node.children !== undefined,
      }))
    : (getTargetOptions(effectType) ?? []).map((option) => ({ ...option, isGroup: false }))

  const SelectControl = allowsMultipleTargets(effectType) ? Checkbox : Radio

  return (
    <Paper>
      <List disablePadding>
        {rows.map((row, index) => {
          const selectedInside = row.isGroup
            ? selectedTargets.filter((target) => target.startsWith(`${row.value}.`)).length
            : 0
          return (
            <ListItem
              key={row.value}
              disablePadding
              divider={index < rows.length - 1}
              secondaryAction={row.isGroup
                ? <RiArrowRightSLine size={18} style={{ color: "var(--mui-palette-text-secondary)" }} />
                : undefined}
            >
              <ListItemButton
                onClick={() => (row.isGroup ? onDrillInto(row.value) : onToggleTarget(row.value))}
                sx={{ minHeight: 48 }}
              >
                {!row.isGroup && (
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <SelectControl
                      edge="start"
                      tabIndex={-1}
                      disableRipple
                      checked={toArray(selectedTargets).includes(row.value)}
                      slotProps={{ input: { "aria-label": row.label } }}
                    />
                  </ListItemIcon>
                )}
                <ListItemText
                  primary={row.label}
                  secondary={selectedInside > 0 ? `${selectedInside} selected` : undefined}
                />
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </Paper>
  )
}
