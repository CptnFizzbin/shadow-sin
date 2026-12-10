import Stack from "@mui/material/Stack"
import type { FC } from "react"

import {
  MentalAttributes,
  PhysicalAttributes,
  SpecialAttributes,
} from "#data/attributes/attributeKey.ts"
import { Label } from "#ui/text/label.tsx"

import { AttributeList } from "./attributeList.tsx"

export const BiologyAttributes: FC = () => {
  return (
    <Stack>
      <Label label="min / max (aug)" />

      <Stack sx={{ gap: 0 }}>
        <AttributeList attrKeys={PhysicalAttributes} />
        <AttributeList attrKeys={MentalAttributes} />
        <AttributeList attrKeys={SpecialAttributes} />
      </Stack>
    </Stack>
  )
}
