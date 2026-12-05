import type { FC } from "react"

import { EntityCard } from "#app/components/ui/cards/entityCard/entityCard.tsx"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { AccessLevelLabels } from "#data/matrix/accessLevel.ts"
import type { KnownNode } from "#data/matrix/knownNode.ts"
import { NodeTypeLabels } from "#data/matrix/nodeType.ts"
import type { MatrixAttributeKey } from "#rules/matrix/matrixNodeFormulas.ts"
import { MatrixNodeFormulas } from "#rules/matrix/matrixNodeFormulas.ts"

import { NodeProgramsControls } from "./nodeProgramsControls.tsx"

const MATRIX_STAT_LABELS: { key: MatrixAttributeKey, label: string }[] = [
  { key: AttributeKey.system, label: "Sys" },
  { key: AttributeKey.firewall, label: "FWL" },
  { key: AttributeKey.response, label: "Rsp" },
  { key: AttributeKey.signal, label: "Sig" },
]

interface MatrixNodeCardProps {
  node: KnownNode
  runningProgramCount: number
  isActive: boolean
  onEdit: () => void
  onRemove: () => void
  onSetActive: () => void
  onDeactivate: () => void
}

export const MatrixNodeCard: FC<MatrixNodeCardProps> = ({
  node,
  runningProgramCount,
  isActive,
  onEdit,
  onRemove,
  onSetActive,
  onDeactivate,
}) => (
  <EntityCard entity={node} onEdit={onEdit} onRemove={onRemove}>
    <EntityCard.Layout.TitleRight>
      {isActive && <EntityCard.Stat value="Active" type="rating" />}
    </EntityCard.Layout.TitleRight>

    <EntityCard.Layout.HeaderRow>
      <EntityCard.Stat value={NodeTypeLabels[node.nodeType]} />
      <EntityCard.Stat value={AccessLevelLabels[node.accessLevel]} />
    </EntityCard.Layout.HeaderRow>

    <EntityCard.Layout.BodyRow sx={{ flexWrap: "wrap" }}>
      {MATRIX_STAT_LABELS.map(({ key, label }) => (
        <EntityCard.Stat
          key={key}
          label={label}
          value={key === AttributeKey.response
            ? MatrixNodeFormulas.getEffectiveResponse(node, runningProgramCount)
            : MatrixNodeFormulas.getAttribute(node, key)}
        />
      ))}
      <EntityCard.Stat
        label="Processor Limit"
        value={`${runningProgramCount}/${MatrixNodeFormulas.getProcessorLimit(node)}`}
      />
    </EntityCard.Layout.BodyRow>

    <EntityCard.Layout.BodyRow>
      <NodeProgramsControls nodeId={node.id} />
    </EntityCard.Layout.BodyRow>

    <EntityCard.Action
      label={isActive ? "Deactivate" : "Set Active"}
      onClick={isActive ? onDeactivate : onSetActive}
    />
  </EntityCard>
)
