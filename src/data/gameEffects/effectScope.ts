import { z } from "zod"

import { ItemType } from "#data/items/itemType.ts"

/** The position in the Runner's Item tree a Scope is measured from, relative to the granting Item. */
export type ScopeRelativeTo = "self" | "root" | "parent" | "children" | "siblings" | "runner"

/** Widens a Scope from its `relativeTo` position to every Item above or below it, including that position. */
export type ScopeRelation = "ancestors" | "descendants"

/**
 * Which Item instance(s) a GameEffect reaches, measured from the Item granting it. Omitted fields
 * mean `relativeTo: "self"`, no `relation`, and every Item type.
 */
export interface EffectScope {
  relativeTo?: ScopeRelativeTo
  relation?: ScopeRelation
  itemType?: ItemType | ItemType[]
}

export const EffectScopeSchema = z.object({
  relativeTo: z.enum(["self", "root", "parent", "children", "siblings", "runner"]).optional(),
  relation: z.enum(["ancestors", "descendants"]).optional(),
  itemType: z.union([z.enum(ItemType), z.array(z.enum(ItemType))]).optional(),
}) satisfies z.ZodType<EffectScope>
