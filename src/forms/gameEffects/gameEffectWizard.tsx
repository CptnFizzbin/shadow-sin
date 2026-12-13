import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import { RiArrowLeftLine } from "@remixicon/react"
import type { FC } from "react"
import { useState } from "react"

import { toArray } from "#common/array/arrayUtils.ts"
import type { EffectScope } from "#data/gameEffects/effectScope.ts"
import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { GameEffectType } from "#data/gameEffects/gameEffectType.ts"
import type { PoolIdNode } from "#rules/gameEffects/poolId.ts"
import { buildPoolIdTree } from "#rules/gameEffects/poolId.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selector.ts"
import { SkillsSelectors } from "#state/runner/skills/skills.selector.ts"
import type { ControlledDialogProps } from "#ui/dialog/controlledDialogProps.ts"
import { ControlledDialog, Dialog } from "#ui/dialog/dialog.tsx"
import { useDialog } from "#ui/dialog/useDialog.tsx"

import { EffectScopeStep } from "./effectScopeStep.tsx"
import { EffectTargetStep } from "./effectTargetStep.tsx"
import { EffectTypeStep } from "./effectTypeStep.tsx"
import type { EffectWizardFrame, EffectWizardStack } from "./effectWizardNavigation.ts"
import {
  allowsMultipleTargets,
  defaultItemScope,
  initialEffectWizardStack,
  nextWizardFrame,
  popWizardFrame,
  pushWizardFrame,
  resolveEffectWithoutScopeStep,
} from "./effectWizardNavigation.ts"
import { poolIdNodeLabel } from "./poolIdLabels.ts"

const findPoolIdNode = (nodes: PoolIdNode[], id: string): PoolIdNode | undefined => {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = node.children && findPoolIdNode(node.children, id)
    if (found) return found
  }
  return undefined
}

interface GameEffectWizardDialogProps extends ControlledDialogProps<GameEffectData> {
  /** The effect being edited, or `null` to author a new one. */
  initialEffect: GameEffectData | null
  /** Whether the effect's source is an Item; any other source has no Scope step. */
  attachedToItem: boolean
}

/**
 * The Effect Type → Target(s) → Scope authoring dialog. Steps with nothing to choose are
 * skipped, and it closes with the finished effect, or with nothing when cancelled.
 */
export const GameEffectWizardDialog: FC<GameEffectWizardDialogProps> = ({
  ctrl,
  initialEffect,
  attachedToItem,
}) => {
  const onComplete = (effect: GameEffectData) => ctrl.close(effect)
  const onCancel = () => ctrl.close()
  const [effect, setEffect] = useState<GameEffectData>(initialEffect ?? { type: "", value: 0 })
  const [stack, setStack] = useState<EffectWizardStack>(initialEffectWizardStack)

  const knowledgeSkills = useRunnerSelector(SkillsSelectors.selectKnowledgeSkills)
  const languageSkills = useRunnerSelector(SkillsSelectors.selectLanguageSkills)
  const poolIdTree = buildPoolIdTree({ knowledgeSkills, languageSkills })
  const skillNames = Object.fromEntries([...knowledgeSkills, ...languageSkills].map((skill) => [skill.id, skill.name]))

  const frame: EffectWizardFrame = stack[stack.length - 1]
  const selectedTargets = toArray(effect.target)

  const advance = (completedStep: "type" | "target", authored: GameEffectData) => {
    const next = nextWizardFrame(completedStep, authored, attachedToItem)
    if (next?.step === "scope") {
      setEffect({ ...authored, scope: authored.scope ?? defaultItemScope(authored.type) })
      setStack(pushWizardFrame(stack, next))
    } else if (next) setStack(pushWizardFrame(stack, next))
    else onComplete(resolveEffectWithoutScopeStep(authored))
  }

  const goBack = () => {
    if (stack.length > 1) setStack(popWizardFrame(stack))
    else onCancel()
  }

  const selectType = (effectType: string) => {
    const authored = effect.type === effectType
      ? effect
      : { ...effect, type: effectType, target: undefined, subTarget: undefined, scope: undefined }
    setEffect(authored)
    advance("type", authored)
  }

  const toggleTarget = (target: string) => {
    const next = !allowsMultipleTargets(effect.type)
      ? [target]
      : selectedTargets.includes(target)
        ? selectedTargets.filter((existing) => existing !== target)
        : [...selectedTargets, target]
    setEffect({
      ...effect,
      target: next.length === 0 ? undefined : next.length === 1 ? next[0] : next,
      subTarget: undefined,
    })
  }

  const selectScope = (scope: EffectScope) => setEffect({ ...effect, scope })

  const drilledGroup = frame.step === "target" && frame.groupId ? findPoolIdNode(poolIdTree, frame.groupId) : undefined
  const title = frame.step === "type"
    ? "Effect Type"
    : frame.step === "scope"
      ? "Scope"
      : drilledGroup ? poolIdNodeLabel(drilledGroup, skillNames) : "Target(s)"

  return (
    <ControlledDialog ctrl={ctrl} onClose={false} maxWidth="sm">
      <Dialog.Title>
        <Stack direction="row" sx={{ alignItems: "center" }}>
          <IconButton aria-label="Back" onClick={goBack}>
            <RiArrowLeftLine size={20} />
          </IconButton>
          <Box sx={{ flex: 1 }}>{title}</Box>
          {/* Spacer mirrors the back button so the title stays centered. */}
          <Box sx={{ width: 36 }} />
        </Stack>
      </Dialog.Title>

      <Dialog.Content dividers>
        {frame.step === "type" && (
          <EffectTypeStep selectedType={effect.type} onSelectType={selectType} />
        )}
        {frame.step === "target" && (
          <EffectTargetStep
            effectType={effect.type}
            selectedTargets={selectedTargets}
            poolIdNodes={effect.type === GameEffectType.dicePoolMod ? (drilledGroup?.children ?? poolIdTree) : []}
            skillNames={skillNames}
            onToggleTarget={toggleTarget}
            onDrillInto={(groupId) => setStack(pushWizardFrame(stack, { step: "target", groupId }))}
          />
        )}
        {frame.step === "scope" && (
          <EffectScopeStep scope={effect.scope} onSelectScope={selectScope} />
        )}
      </Dialog.Content>

      <Dialog.Actions>
        <Button onClick={onCancel}>Cancel</Button>
        {frame.step === "target" && (
          <Button
            variant="contained"
            disabled={selectedTargets.length === 0}
            onClick={() => advance("target", effect)}
          >
            {attachedToItem ? "Next" : "Done"}
          </Button>
        )}
        {frame.step === "scope" && (
          <Button variant="contained" onClick={() => onComplete(effect)}>
            Done
          </Button>
        )}
      </Dialog.Actions>
    </ControlledDialog>
  )
}

type UseGameEffectWizardDialogProps = Omit<GameEffectWizardDialogProps, keyof ControlledDialogProps<GameEffectData>>

export const useGameEffectWizardDialog = () => useDialog<GameEffectData, UseGameEffectWizardDialogProps>(
  (ctrl, props) => <GameEffectWizardDialog ctrl={ctrl} {...props} />,
)
