import type { BuilderSectionId } from "#state/builder/builderSectionId.ts"

export interface BpLineItem {
  /** The Builder section the line links to. */
  sectionId: BuilderSectionId
  /** Overrides the section's own label, for a line that isn't a whole section. */
  label?: string
  spent: number
  allowance?: number
  enabled?: boolean
  isOverBudget?: boolean
}
