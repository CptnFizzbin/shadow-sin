import { z } from "zod"

import { AttributeKey, AttributeLabels } from "#data/attributes/attributeKey.ts"

import { SpiritType, SpiritTypeLabels } from "./spiritData.ts"

export { SpiritType }

export const spiritTypeSelectOptions = Object.values(SpiritType).map((spiritType) => ({
  value: spiritType,
  label: SpiritTypeLabels[spiritType],
}))

export interface TraditionSpiritTypes {
  combat: SpiritType
  detection: SpiritType
  health: SpiritType
  illusion: SpiritType
  manipulation: SpiritType
}

/** The attributes a tradition may pair with Willpower to resist Drain. */
const DrainAttributes = [AttributeKey.charisma, AttributeKey.intuition, AttributeKey.logic] as const

export interface TraditionData {
  name: string
  spiritTypes: TraditionSpiritTypes
  // Wider than `DrainAttributes`: saved runners holding any other attribute are deliberately left as they are.
  drainAttribute: AttributeKey
  concept?: string
  /** Whether the tradition's spirits possess a vessel instead of materializing; absent means they materialize. */
  possessionBased?: boolean
}

export const TraditionDataSchema = z.object({
  name: z.string().min(1, "Name is required"),
  spiritTypes: z.object({
    combat: z.enum(SpiritType, { error: "Combat spirit type is required" }),
    detection: z.enum(SpiritType, { error: "Detection spirit type is required" }),
    health: z.enum(SpiritType, { error: "Health spirit type is required" }),
    illusion: z.enum(SpiritType, { error: "Illusion spirit type is required" }),
    manipulation: z.enum(SpiritType, { error: "Manipulation spirit type is required" }),
  }),
  drainAttribute: z.enum(DrainAttributes, { error: "Drain attribute must be Charisma, Intuition or Logic" }),
  concept: z.string().optional(),
  possessionBased: z.boolean().optional(),
}) satisfies z.ZodType<TraditionData>

export const drainAttributeSelectOptions = DrainAttributes.map((key) => ({ value: key, label: AttributeLabels[key] }))
