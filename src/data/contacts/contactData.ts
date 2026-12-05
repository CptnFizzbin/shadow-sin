import { z } from "zod"

import { EntityKind } from "#data/entities/entityKind.ts"
import type { CollectionOf } from "#data/entities/traits/collectionOf.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"

import type { ContactSkillData } from "./contactSkillData.ts"
import { ContactSkillDataSchema } from "./contactSkillData.ts"
import type { FavourData } from "./favourData.ts"
import { FavourDataSchema } from "./favourData.ts"

/** The fields only a Contact has. */
type EntityWithFieldsForContact = {
  connection: number
  loyalty: number
  role?: string
}

/** A Contact: someone the Runner knows, rated for Connection and Loyalty. */
export type ContactData =
  & EntityOf<EntityKind.contact>
  & EntityWithText
  & EntityWithFieldsForContact
  & CollectionOf<"contactSkills", ContactSkillData>
  & CollectionOf<"favours", FavourData>

// Data Packets and the GM's saved contacts never pass through Runner migrations, so a contact shared
// before the Key Active / Knowledge skill split (`knowledgeSkills`), before Contacts were an Entity kind,
// or before their skills were `contactSkills`, is brought up to date here.
const upgradeImportedContact = (input: unknown): unknown => {
  if (typeof input !== "object" || input === null) return input
  const { knowledgeSkills, skills, ...contact } = input as Record<string, unknown>
  return {
    ...contact,
    kind: contact.kind ?? EntityKind.contact,
    id: contact.id ?? crypto.randomUUID(),
    contactSkills: contact.contactSkills ?? skills ?? knowledgeSkills ?? [],
    favours: contact.favours ?? [],
  }
}

export const ContactDataSchema = z.preprocess(upgradeImportedContact, z.object({
  kind: z.literal(EntityKind.contact),
  id: z.uuid(),
  name: z.string().min(1, "Name is required"),
  connection: z.number().int(),
  loyalty: z.number().int(),
  role: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
  contactSkills: z.array(ContactSkillDataSchema),
  favours: z.array(FavourDataSchema),
})) satisfies z.ZodType<ContactData>
