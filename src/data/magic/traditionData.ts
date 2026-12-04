import { z } from "zod"

import { AttributeKey, AttributeLabels, MentalAttributes, PhysicalAttributes } from "#data/attributes/attributeKey.ts"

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

export interface TraditionData {
  name: string
  spiritTypes: TraditionSpiritTypes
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
  drainAttribute: z.enum(AttributeKey),
  concept: z.string().optional(),
  possessionBased: z.boolean().optional(),
}) satisfies z.ZodType<TraditionData>

export const drainAttributeSelectOptions = [...PhysicalAttributes, ...MentalAttributes].map(
  (key) => ({ value: key, label: AttributeLabels[key] }),
)
