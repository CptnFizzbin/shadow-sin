import { z } from "zod"

import { AttributeKey, AttributeLabels, MentalAttributes, PhysicalAttributes } from "#data/attributes/attributeKey.ts"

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
    combat: z.enum(SpiritType, { error: "Combat spirit type is required" }),
    detection: z.enum(SpiritType, { error: "Detection spirit type is required" }),
    health: z.enum(SpiritType, { error: "Health spirit type is required" }),
    illusion: z.enum(SpiritType, { error: "Illusion spirit type is required" }),
    manipulation: z.enum(SpiritType, { error: "Manipulation spirit type is required" }),
  }),
  drainAttribute: z.enum(AttributeKey),
  concept: z.string().optional(),
  possessionBased: z.boolean().optional(),
}) satisfies z.ZodType<TraditionData>

export const drainAttributeSelectOptions = [...PhysicalAttributes, ...MentalAttributes].map(
  (key) => ({ value: key, label: AttributeLabels[key] }),
)
