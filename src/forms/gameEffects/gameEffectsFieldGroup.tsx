import type { GameEffectData } from "#data/gameEffects/gameEffectData.ts"
import { withFieldGroup } from "#forms/tanstackForm/useAppForm.ts"

import { GameEffectsSummary } from "./gameEffectsSummary.tsx"

interface FormFields {
  effects?: GameEffectData[]
}

export const GameEffectsFieldGroup = withFieldGroup({
  defaultValues: {
    effects: [],
  } as FormFields,
  props: {} as {
    /** Whether the effects belong to an Item; any other source can only reach the whole Runner. Defaults to `false`. */
    attachedToItem?: boolean
  },
  render: ({ group, attachedToItem = false }) => {
    return (
      <group.AppField name="effects">
        {(field) => {
          const effects = (field.state.value as GameEffectData[]) ?? []

          return (
            <GameEffectsSummary
              effects={effects}
              attachedToItem={attachedToItem}
              onChange={(updated) => field.handleChange(updated)}
            />
          )
        }}
      </group.AppField>
    )
  },
})
