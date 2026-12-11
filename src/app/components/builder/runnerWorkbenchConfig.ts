import type { FC } from "react"

import { AttributesBuilderSection } from "#app/components/entities/attributes/builder/attributesBuilderSection.tsx"
import { GearBuilderSection } from "#app/components/entities/items/builder/gearBuilderSection.tsx"
import {
  AdeptPowersBuilderSection,
} from "#app/components/runner/awakenings/adept/adeptPowers/builder/adeptPowersBuilderSection.tsx"
import { SpellsBuilderSection } from "#app/components/runner/awakenings/magician/builder/spellsBuilderSection.tsx"
import {
  ComplexFormsBuilderSection,
} from "#app/components/runner/awakenings/technomancer/builder/complexForms/complexFormsBuilderSection.tsx"
import {
  SpritesBuilderSection,
} from "#app/components/runner/awakenings/technomancer/builder/sprites/spritesBuilderSection.tsx"
import { KarmaBuilderSection } from "#app/components/runner/karma/builder/karmaBuilderSection.tsx"
import { BiologyBuilderSection } from "#app/components/runner/sections/biology/builder/biologyBuilderSection.tsx"
import { ContactsBuilderSection } from "#app/components/runner/sections/contacts/builder/contactsBuilderSection.tsx"
import { FinancesBuilderSection } from "#app/components/runner/sections/finances/builder/financesBuilderSection.tsx"
import { ProfileBuilderSection } from "#app/components/runner/sections/profile/builder/profileBuilderSection.tsx"
import { QualitiesBuilderSection } from "#app/components/runner/sections/qualities/builder/qualitiesBuilderSection.tsx"
import { ActiveSkillsBuilderSection } from "#app/components/skills/builder/activeSkills/activeSkillsBuilderSection.tsx"
import {
  KnowledgeSkillsBuilderSection,
} from "#app/components/skills/builder/knowledgeSkills/knowledgeSkillsBuilderSection.tsx"
import type { EditorTabId } from "#app/components/ui/nav/builder/editorTabId.ts"
import { builderTabOrder, editorTabOrder, FINALIZE_TAB_ID } from "#app/components/ui/nav/builder/editorTabId.ts"
import { BuilderSectionId } from "#state/builder/builderSectionId.ts"
import { UnderConstruction } from "#ui/alerts/underConstruction.tsx"

import { FinalizeSection } from "./finalizeSection.tsx"

export type RunnerWorkbenchMode = "builder" | "editor"

/** What differs between the Builder and the Editor when they share the workbench shell. */
interface RunnerWorkbenchConfig {
  tabOrder: EditorTabId[]
  /** Tabs with no entry render nothing. */
  tabComponents: Partial<Record<EditorTabId, FC>>
  resetLabel: string
  /** Whether the creation-budget summary is shown above the active tab. */
  showBuildPoints: boolean
}

const sharedTabComponents = {
  [BuilderSectionId.profile]: ProfileBuilderSection,
  [BuilderSectionId.biology]: BiologyBuilderSection,
  [BuilderSectionId.attributes]: AttributesBuilderSection,
  [BuilderSectionId.qualities]: QualitiesBuilderSection,
  [BuilderSectionId.activeSkills]: ActiveSkillsBuilderSection,
  [BuilderSectionId.knowledgeSkills]: KnowledgeSkillsBuilderSection,
  [BuilderSectionId.spells]: SpellsBuilderSection,
  [BuilderSectionId.adeptPowers]: AdeptPowersBuilderSection,
  [BuilderSectionId.complexForms]: ComplexFormsBuilderSection,
  [BuilderSectionId.sprites]: SpritesBuilderSection,
  [BuilderSectionId.gear]: GearBuilderSection,
  [BuilderSectionId.contacts]: ContactsBuilderSection,
  [FINALIZE_TAB_ID]: FinalizeSection,
} satisfies Partial<Record<EditorTabId, FC>>

export const runnerWorkbenchConfigs: Record<RunnerWorkbenchMode, RunnerWorkbenchConfig> = {
  // Reputation, Karma and Finances aren't in builderTabOrder, so the Builder has no component for them.
  builder: {
    tabOrder: builderTabOrder,
    tabComponents: sharedTabComponents,
    resetLabel: "Reset",
    showBuildPoints: true,
  },
  editor: {
    tabOrder: editorTabOrder,
    tabComponents: {
      ...sharedTabComponents,
      [BuilderSectionId.reputation]: UnderConstruction,
      [BuilderSectionId.karma]: KarmaBuilderSection,
      [BuilderSectionId.finances]: FinancesBuilderSection,
    },
    resetLabel: "Revert",
    showBuildPoints: false,
  },
}
