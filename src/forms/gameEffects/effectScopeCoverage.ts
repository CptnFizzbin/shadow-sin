import type { EffectScope } from "#data/gameEffects/effectScope.ts"

/** The positions in the Scope schematic, measured from the Item granting the effect. */
export type ScopeSchematicBox = "root" | "parent" | "self" | "children" | "siblings"

export const scopeSchematicBoxes: ScopeSchematicBox[] = ["root", "parent", "self", "children", "siblings"]

const boxesAbove: Record<ScopeSchematicBox, ScopeSchematicBox[]> = {
  root: ["root"],
  parent: ["parent", "root"],
  self: ["self", "parent", "root"],
  children: ["children", "self", "parent", "root"],
  siblings: ["siblings", "parent", "root"],
}

const boxesBelow: Record<ScopeSchematicBox, ScopeSchematicBox[]> = {
  root: ["root", "parent", "self", "children", "siblings"],
  parent: ["parent", "self", "children", "siblings"],
  self: ["self", "children"],
  children: ["children"],
  siblings: ["siblings"],
}

/**
 * The schematic boxes a Scope reaches, for highlighting the Player's current choice.
 *
 * @param scope - the Scope being picked; omitted fields mean the granting Item itself
 * @returns every box the Scope covers; a Scope relative to the Runner covers them all
 */
export const scopeCoverage = (scope: EffectScope | undefined): ScopeSchematicBox[] => {
  const relativeTo = scope?.relativeTo ?? "self"
  if (relativeTo === "runner") return [...scopeSchematicBoxes]
  if (scope?.relation === "ancestors") return boxesAbove[relativeTo]
  if (scope?.relation === "descendants") return boxesBelow[relativeTo]
  return [relativeTo]
}

/** A named Scope the Player can pick in the Scope step. */
interface ScopePreset {
  label: string
  description: string
  scope: EffectScope
}

export const scopePresets: ScopePreset[] = [
  { label: "This item", description: "Only the item carrying the effect", scope: { relativeTo: "self" } },
  { label: "This item and everything inside it", description: "Itself, its children and their descendants", scope: { relativeTo: "self", relation: "descendants" } },
  { label: "Children", description: "Items directly inside this item", scope: { relativeTo: "children" } },
  { label: "Parent", description: "The item this one is inside", scope: { relativeTo: "parent" } },
  { label: "Siblings", description: "Other items inside the same parent", scope: { relativeTo: "siblings" } },
  { label: "Everything in the parent", description: "The parent and everything below it", scope: { relativeTo: "parent", relation: "descendants" } },
  { label: "Everything in the top-level item", description: "The root item and everything below it", scope: { relativeTo: "root", relation: "descendants" } },
  { label: "Top-level item", description: "The outermost item holding this one", scope: { relativeTo: "root" } },
  { label: "Whole Runner", description: "The Runner's own stats, not a particular item", scope: { relativeTo: "runner" } },
]

/** Whether two Scopes pick the same position and relation, treating omitted fields as their defaults. */
export const isSameScopeSelection = (a: EffectScope | undefined, b: EffectScope | undefined): boolean =>
  (a?.relativeTo ?? "self") === (b?.relativeTo ?? "self") && a?.relation === b?.relation
