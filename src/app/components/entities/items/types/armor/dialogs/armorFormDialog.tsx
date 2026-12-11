import type { FC } from "react"

import { ItemDialog } from "#app/components/entities/items/dialogs/itemDialog.tsx"
import { ArmorFormFields } from "#app/components/entities/items/types/armor/forms/armorFormFields.tsx"
import { GearFormLicenseSection } from "#app/components/entities/items/types/licenses/gearFormLicenseSection.tsx"
import type { UUID } from "#common/uuid/uuidUtils.ts"
import type { ArmorData } from "#data/items/armorData.ts"
import { armorFieldMap, useArmorForm } from "#forms/items/types/armor/useArmorForm.tsx"
import type { AnyDialogCtrl } from "@cptn-fizzbin/dialog-ctrl"
import { useDialog } from "@cptn-fizzbin/dialog-ctrl"

interface ArmorFormDialogProps {
  ctrl: AnyDialogCtrl
  armor?: ArmorData
  wizard?: boolean
  parentId?: UUID
}

export const ArmorFormDialog: FC<ArmorFormDialogProps> = ({ ctrl, armor, wizard, parentId }) => {
  const title = armor ? "Edit Armor" : "Add Armor"

  const form = useArmorForm({
    armor,
    parentId,
    onSubmit: (armorData) => ctrl.close(armorData),
  })

  return (
    <ItemDialog
      form={form}
      title={title}
      ctrl={ctrl}
      wizard={wizard}
      options={{
        hasEffects: true,
        isSubItem: Boolean(parentId),
      }}
      slots={{
        itemFields: () => (
          <>
            <ArmorFormFields form={form} fields={armorFieldMap} />
            <GearFormLicenseSection form={form} />
          </>
        ),
      }}
    />
  )
}

type UseArmorFormDialogProps = Omit<ArmorFormDialogProps, "ctrl">

export const useArmorFormDialog = () => useDialog<ArmorData, UseArmorFormDialogProps | undefined>(
  (ctrl, props) => <ArmorFormDialog ctrl={ctrl} {...props} />,
)
