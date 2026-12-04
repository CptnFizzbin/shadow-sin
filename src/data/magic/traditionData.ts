import { z } from "zod"

import { AttributeKey, AttributeLabels } from "#data/attributes/attributeKey.ts"

import { SpiritType, SpiritTypeLabels } from "./spiritData.ts"
import { isTraditionSpirit } from "./spiritRegistry.ts"

export { SpiritType }

export const spiritTypeSelectOptions = Object.values(SpiritType).filter(isTraditionSpirit).map((spiritType) => ({
  value: spiritType,
  label: SpiritTypeLabels[spiritType],
}))

const traditionSpiritTypeSchema = (slotLabel: string) =>
  z.enum(SpiritType, { error: `${slotLabel} spirit type is required` })
    .refine(isTraditionSpirit, `${slotLabel} spirit type can't be a Watcher or other non-tradition spirit`)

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
    combat: traditionSpiritTypeSchema("Combat"),
    detection: traditionSpiritTypeSchema("Detection"),
    health: traditionSpiritTypeSchema("Health"),
    illusion: traditionSpiritTypeSchema("Illusion"),
    manipulation: traditionSpiritTypeSchema("Manipulation"),
  }),
  drainAttribute: z.enum(DrainAttributes, { error: "Drain attribute must be Charisma, Intuition or Logic" }),
  concept: z.string().optional(),
  possessionBased: z.boolean().optional(),
}) satisfies z.ZodType<TraditionData>

export const drainAttributeSelectOptions = DrainAttributes.map((key) => ({ value: key, label: AttributeLabels[key] }))
