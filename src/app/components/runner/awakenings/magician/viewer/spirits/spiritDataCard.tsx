import Stack from "@mui/material/Stack"
import type { FC } from "react"

import { SpiritCard } from "#app/components/ui/cards/spiritCard/spiritCard.tsx"
import { AttributeKey, MentalAttributes, PhysicalAttributes } from "#data/attributes/attributeKey.ts"
import { describeCritterPower } from "#data/magic/critterPowerCatalog.ts"
import type { SpiritData } from "#data/magic/spiritData.ts"
import {
  calculateSpiritAttributes,
  calculateSpiritConditionMonitor,
  calculateSpiritInitiative,
  SpiritTypeLabels,
} from "#data/magic/spiritData.ts"
import { SpiritRegistry } from "#data/magic/spiritRegistry.ts"
import { attrValue } from "#rules/attributes/attributeFormulas.ts"
import { spiritBasePowers } from "#rules/magic/spiritManifestation.ts"
import { UnderConstruction } from "#ui/alerts/underConstruction.tsx"

import { CritterPowerChip } from "./critterPowerChip.tsx"

const SPIRIT_SPECIAL_ATTRS = [AttributeKey.edge, AttributeKey.magic] as const

interface SpiritDataCardProps {
  spirit: SpiritData
  /** Whether the Runner's tradition is possession-based, which gives the spirit Possession instead of Materialization. */
  possessionBased: boolean
  onEdit: () => void
  onRemove: () => void
  onDamageChange: (damage: SpiritData["damage"]) => void
}

export const SpiritDataCard: FC<SpiritDataCardProps> = ({ spirit, possessionBased, onEdit, onRemove, onDamageChange }) => {
  const title = spirit.name || SpiritTypeLabels[spirit.spiritType]

  const { physicalScore, physicalIp, astralBase, astralIp } = calculateSpiritInitiative(spirit.rating, spirit.spiritType)
  const attrs = calculateSpiritAttributes(spirit.rating, spirit.spiritType)
  const { physical: physicalMax, stun: stunMax } = calculateSpiritConditionMonitor(spirit.rating, spirit.spiritType)
  const registry = SpiritRegistry[spirit.spiritType]

  return (
    <SpiritCard id={spirit.id} name={title} kind={spirit.kind} onEdit={onEdit} onRemove={onRemove}>
      {spirit.name && (
        <SpiritCard.Layout.HeaderRow>
          <SpiritCard.SubType label={SpiritTypeLabels[spirit.spiritType]} />
        </SpiritCard.Layout.HeaderRow>
      )}

      <SpiritCard.Layout.BodyRow sx={{ flexWrap: "wrap" }}>
        <SpiritCard.Stat label="Force" value={spirit.rating} />
        <SpiritCard.Stat label="Services" value={`${spirit.services.used}/${spirit.services.max}`} />
        <SpiritCard.Stat label="Init" value={`${physicalScore} (${physicalIp}IP)`} />
        <SpiritCard.Stat label="Astral" value={`${astralBase} (${astralIp}IP)`} />
        {registry.movement && <SpiritCard.Stat label="Move" value={registry.movement} />}
        {spirit.bound && <SpiritCard.Stat value="Bound" type="rating" />}
      </SpiritCard.Layout.BodyRow>

      {registry.skills.length > 0 && (
        <SpiritCard.Layout.BodyRow>
          <SpiritCard.SkillList
            skills={registry.skills.map((skill) => ({
              name: skill.name,
              pool: spirit.rating + attrValue(attrs, skill.attribute),
            }))}
          />
        </SpiritCard.Layout.BodyRow>
      )}

      <SpiritCard.Layout.BodyRow>
        <SpiritCard.PowerList>
          {spiritBasePowers(spirit.spiritType, possessionBased).map((power) => (
            <CritterPowerChip key={power} power={describeCritterPower(power)} force={spirit.rating} attrs={attrs} />
          ))}
        </SpiritCard.PowerList>
      </SpiritCard.Layout.BodyRow>

      {spirit.critterPowers.length > 0 && (
        <SpiritCard.Layout.BodyRow>
          <SpiritCard.PowerList label="Optional Powers">
            {spirit.critterPowers.map((power) => (
              <CritterPowerChip key={power.id} power={power} force={spirit.rating} attrs={attrs} color="secondary" />
            ))}
          </SpiritCard.PowerList>
        </SpiritCard.Layout.BodyRow>
      )}

      {spirit.notes && (
        <SpiritCard.Layout.BodyRow>
          <SpiritCard.Notes value={spirit.notes} />
        </SpiritCard.Layout.BodyRow>
      )}

      {possessionBased && (
        <SpiritCard.Layout.BodyRow>
          <UnderConstruction
            title="Vessel"
            description="Stats for the vessel this spirit possesses aren't tracked yet."
          />
        </SpiritCard.Layout.BodyRow>
      )}

      <SpiritCard.Layout.BodyRow>
        <SpiritCard.AttributeBlock
          values={attrs}
          groups={[PhysicalAttributes, MentalAttributes, SPIRIT_SPECIAL_ATTRS]}
        />
      </SpiritCard.Layout.BodyRow>

      <SpiritCard.Layout.BodyRow>
        <Stack sx={{ flexGrow: 1 }}>
          <SpiritCard.DamageTrack
            label="Physical"
            max={physicalMax}
            current={spirit.damage.physical}
            onChange={(physical) => onDamageChange({ ...spirit.damage, physical })}
          />
        </Stack>
        <Stack sx={{ flexGrow: 1 }}>
          <SpiritCard.DamageTrack
            label="Stun"
            max={stunMax}
            current={spirit.damage.stun}
            onChange={(stun) => onDamageChange({ ...spirit.damage, stun })}
          />
        </Stack>
      </SpiritCard.Layout.BodyRow>
    </SpiritCard>
  )
}
