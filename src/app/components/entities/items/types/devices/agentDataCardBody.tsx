import type { FC } from "react"

import type { EntityCardLeftAction } from "#app/components/ui/cards/entityCard/entityCard.tsx"
import { ItemCard } from "#app/components/ui/cards/itemCard/itemCard.tsx"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import type { AgentData } from "#data/items/agentData.ts"
import { useEntitySelector } from "#state/entity/useEntitySelector.ts"
import { AttrSelectors } from "#state/runner/attributes/attributes.selector.ts"
import { DamageSelectors } from "#state/runner/damage/damage.selector.ts"
import { MatrixSelectors } from "#state/runner/gameState/matrix/matrix.selector.ts"
import { ItemSelectors } from "#state/runner/items/items.selector.ts"
import { Actions } from "#state/runner/runnerStore.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

interface AgentDataCardBodyProps {
  agent: AgentData
  onOpen?: () => void
  onEdit?: () => void
  leftAction?: EntityCardLeftAction
}

/** `AgentDataCard`'s actual rendering, reached through `EntityProvider` so `useEntitySelector` resolves against the Agent, not the Runner. */
export const AgentDataCardBody: FC<AgentDataCardBodyProps> = ({ agent, onOpen, onEdit, leftAction }) => {
  const dispatch = useRunnerStoreDispatch()
  const system = useEntitySelector(AttrSelectors.selectValue, { key: AttributeKey.system })
  const firewall = useEntitySelector(AttrSelectors.selectValue, { key: AttributeKey.firewall })
  const { response, signal } = useRunnerSelector(MatrixSelectors.selectAgentHostedAttributes, { itemId: agent.id })
  const damageMax = useEntitySelector(DamageSelectors.selectMatrixMax)
  const runningPrograms = useRunnerSelector(ItemSelectors.selectChildListOf, { itemId: agent.id })

  const removeAgent = () => dispatch(Actions.item.programs.destroy(agent.id))

  const handleDamageChange = (value: number) =>
    dispatch(Actions.item.setDamage({ itemId: agent.id, track: DamageTrackKey.matrix, value }))

  return (
    <ItemCard item={agent} onOpen={onOpen} onEdit={onEdit} onRemove={removeAgent} leftAction={leftAction}>
      <ItemCard.Stat label="System" value={system} type="rating" />
      <ItemCard.Stat label="Firewall" value={firewall} type="rating" />
      <ItemCard.Stat label="Response" value={response} type="rating" />
      <ItemCard.Stat label="Signal" value={signal} type="rating" />

      <ItemCard.Layout.BodyRow>
        <ItemCard.DamageTrack
          label="Matrix"
          max={damageMax}
          current={agent.damage.matrix}
          onChange={handleDamageChange}
        />
      </ItemCard.Layout.BodyRow>

      {runningPrograms.length > 0 && (
        <ItemCard.Layout.BodyRow
          direction="column"
          sx={{ gap: 0.25, paddingLeft: 1, borderLeft: "2px solid", borderColor: "secondary.dark" }}
        >
          {runningPrograms.map((program) => (
            <ItemCard.Subitem key={program.id} name={program.name} />
          ))}
        </ItemCard.Layout.BodyRow>
      )}
    </ItemCard>
  )
}
