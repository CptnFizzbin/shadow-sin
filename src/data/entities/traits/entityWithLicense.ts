import { z } from "zod"

import type { UUID } from "#common/uuid/uuidUtils.ts"

/** An Entity that a Licence can authorize. See GLOSSARY.md's **Licence** entry. */
export type EntityWithLicense = {
  /**
   * The Licence (`ItemType.license`) authorizing this Restricted item.
   * A Licence may cover multiple items — typically several instances of the
   * same gear — but each item is covered by at most one Licence.
   */
  licenseId?: UUID | null
}

export const EntityWithLicenseSchema = z.object({
  licenseId: z.uuid().nullable().optional(),
}) satisfies z.ZodType<EntityWithLicense>
