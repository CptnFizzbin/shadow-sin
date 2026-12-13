import Autocomplete from "@mui/material/Autocomplete"
import Button from "@mui/material/Button"
import FormControl from "@mui/material/FormControl"
import IconButton from "@mui/material/IconButton"
import InputLabel from "@mui/material/InputLabel"
import MenuItem from "@mui/material/MenuItem"
import Select from "@mui/material/Select"
import Stack from "@mui/material/Stack"
import MuiTextField from "@mui/material/TextField"
import { RiDeleteBin6Line } from "@remixicon/react"
import type { FC } from "react"

import { toArray } from "#common/array/arrayUtils.ts"
import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import { GameEffectTypeOptions } from "#data/gameEffects/gameEffectTypeOptions.ts"
import { focusEffectTag } from "#data/magic/focusData.ts"
import { SkillKey } from "#data/skills/skillKey.ts"
import { skillList } from "#data/skills/skillList.ts"

const CUSTOM_SENTINEL = "__custom__"

/** Stacking tags the app's own effects use, offered as suggestions; any other tag can be typed. */
const knownEffectTags = [focusEffectTag]

function isCustomSpec(skillName: SkillKey, specialization: string): boolean {
  const info = skillList[skillName]
  const fixedSpecs = (info?.specializations ?? []).filter((s): s is string => typeof s === "string")
  return specialization !== "" && !fixedSpecs.includes(specialization)
}

/** The effect's type and Target(s) as one line, e.g. "Skill Modifier → Pistols, Longarms". */
const effectHeading = (effect: GameEffectData): string => {
  const typeOption = GameEffectTypeOptions.find((option) => option.value === effect.type)
  const targets = toArray(effect.target).map(
    (target) => typeOption?.targets?.find((option) => option.value === target)?.label ?? target.slice(target.lastIndexOf(".") + 1),
  )
  return [typeOption?.label ?? effect.type, targets.join(", ")].filter(Boolean).join(" → ")
}

interface GameEffectRowProps {
  effect: GameEffectData
  /** Opens the wizard to change the effect's type, Target(s) and Scope. */
  onEdit: () => void
  onChange: (updated: GameEffectData) => void
  onRemove: () => void
}

export const GameEffectRow: FC<GameEffectRowProps> = ({ effect, onEdit, onChange, onRemove }) => {
  // A specialization belongs to one skill, so the wizard only ever stores a single target for it.
  const selectedTarget = toArray(effect.target)[0]

  const customModeActive =
    effect.type === GameEffectType.skillSpecializationMod
    && !!selectedTarget
    && !!effect.subTarget
    && Object.values(SkillKey).includes(selectedTarget as SkillKey)
    && isCustomSpec(selectedTarget as SkillKey, effect.subTarget)

  const selectedSkillName = selectedTarget as SkillKey
  const selectedSkillInfo = selectedSkillName ? skillList[selectedSkillName] : undefined
  const allSpecs = selectedSkillInfo?.specializations ?? []
  const fixedSpecs = allSpecs.filter((s): s is string => typeof s === "string")
  const customEntries = allSpecs.filter(
    (s): s is { custom: true, placeholder: string } =>
      typeof s === "object"
      && s !== null
      && "custom" in s && s.custom && "placeholder" in s
      && typeof s.placeholder === "string",
  )
  const hasFixed = fixedSpecs.length > 0
  const hasCustom = customEntries.length > 0

  const customPlaceholder = customEntries
    .map((entry) => entry.placeholder)
    .filter((p, i, arr) => arr.indexOf(p) === i)
    .join(" / ")

  const dropdownValue = customModeActive ? CUSTOM_SENTINEL : (effect.subTarget ?? "")
  const showCustomTextField = hasCustom && (customModeActive || !hasFixed)

  return (
    <Stack>
      {/* Top Row: Heading (opens the wizard) and Delete Button */}
      <Stack direction="row" sx={{ alignItems: "flex-start" }}>
        <Button
          variant="outlined"
          color="inherit"
          onClick={onEdit}
          sx={{ flexGrow: 1, justifyContent: "flex-start", textAlign: "left" }}
        >
          {effectHeading(effect)}
        </Button>

        <IconButton
          size="small"
          onClick={onRemove}
          sx={{ mt: 0.5 }}
          aria-label="Remove effect"
          title="Remove effect"
        >
          <RiDeleteBin6Line size={16} />
        </IconButton>
      </Stack>

      {/* Second Row: Specialization, Value and Tags */}
      <Stack
        sx={{
          alignItems: "stretch",
          pl: 2,
          ml: 1,
          borderLeft: "2px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" sx={{ flexWrap: "wrap", alignItems: "flex-start" }}>
          {effect.type === GameEffectType.skillSpecializationMod && (
            <Stack sx={{ flex: "1 1 120px" }}>
              {hasFixed && (
                <FormControl size="small" fullWidth>
                  <InputLabel>Specialization</InputLabel>
                  <Select
                    value={dropdownValue}
                    label="Specialization"
                    onChange={(e) => {
                      const value = e.target.value as string
                      if (value === CUSTOM_SENTINEL) {
                        onChange({ ...effect, subTarget: "" })
                      } else {
                        onChange({ ...effect, subTarget: value })
                      }
                    }}
                  >
                    <MenuItem value="" disabled>
                      <em>Select specialization...</em>
                    </MenuItem>
                    {fixedSpecs.map((spec) => (
                      <MenuItem key={spec} value={spec}>
                        {spec}
                      </MenuItem>
                    ))}
                    {hasCustom && (
                      <MenuItem value={CUSTOM_SENTINEL}>
                        <em>Custom...</em>
                      </MenuItem>
                    )}
                  </Select>
                </FormControl>
              )}

              {showCustomTextField && (
                <MuiTextField
                  label={hasFixed ? "Custom Specialization" : "Specialization"}
                  placeholder={customPlaceholder}
                  value={effect.subTarget ?? ""}
                  onChange={(e) => onChange({ ...effect, subTarget: e.target.value })}
                  size="small"
                  fullWidth
                  autoFocus={customModeActive && hasFixed}
                />
              )}

              {!hasFixed && !hasCustom && (
                <FormControl size="small" fullWidth disabled>
                  <InputLabel>Specialization</InputLabel>
                  <Select value="" label="Specialization">
                    <MenuItem value="">
                      <em>None available</em>
                    </MenuItem>
                  </Select>
                </FormControl>
              )}
            </Stack>
          )}

          <MuiTextField
            label="Value"
            type="number"
            size="small"
            sx={{ width: 80 }}
            value={effect.value}
            onChange={(e) => {
              const numVal = (e.target as HTMLInputElement).valueAsNumber
              if (!Number.isNaN(numVal)) {
                onChange({ ...effect, value: numVal })
              }
            }}
            slotProps={{ htmlInput: { step: 1 } }}
          />
        </Stack>

        <Autocomplete
          multiple
          freeSolo
          size="small"
          options={knownEffectTags}
          value={effect.tags ?? []}
          onChange={(_, tags) => {
            const cleanTags = [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))]
            onChange({ ...effect, tags: cleanTags.length > 0 ? cleanTags : undefined })
          }}
          renderInput={(params) => (
            <MuiTextField
              {...params}
              label="Tags"
              placeholder="e.g. focus"
              helperText="Effects that share a tag don't stack: only the highest applies."
            />
          )}
        />
      </Stack>
    </Stack>
  )
}
