import { NullUuid } from "#common/uuid/uuidUtils.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { SpellData } from "#data/magic/spellData.ts"
import {
  SpellCategory,
  SpellDamage,
  SpellDataSchema,
  SpellDrainType,
  SpellDuration,
  SpellRange,
  SpellType,
} from "#data/magic/spellData.ts"
import { useAppForm } from "#forms/tanstackForm/useAppForm.ts"

const defaultValues: SpellData = {
  kind: EntityKind.spell,
  id: NullUuid,
  name: "",
  spellType: SpellType.Physical,
  range: SpellRange.LoS,
  damageType: SpellDamage.Physical,
  category: SpellCategory.Combat,
  drain: {
    type: SpellDrainType.Force,
    value: 0,
  },
  dealsDamage: false,
  duration: SpellDuration.Instantaneous,
  threshold: "",
  voluntaryTargetsOnly: false,
  description: "",
  effects: [],
}

interface SpellFormOptions {
  spell?: SpellData
  onSubmit: (values: SpellData) => void
}

export function useSpellForm(props: SpellFormOptions) {
  return useAppForm({
    defaultValues: {
      ...defaultValues,
      ...props.spell,
    },
    onSubmit: ({ value }) => props.onSubmit(value),
    validators: {
      onChange: SpellDataSchema,
    },
  })
}

export type SpellForm = ReturnType<typeof useSpellForm>
