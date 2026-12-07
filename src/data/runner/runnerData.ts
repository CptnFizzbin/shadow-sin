import { z } from "zod"

import type { ExtendedTestEntry } from "#data/checks/extendedTestData.ts"
import type { ContactData } from "#data/contacts/contactData.ts"
import type { DamageTrackKey } from "#data/entities/damageTrackKey.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import type { EntityWithAttrs, EntityWithDamage, EntityWithItems, EntityWithQualities } from "#data/entities/entityTraits.ts"
import type { CollectionOf } from "#data/entities/traits/collectionOf.ts"
import type { EntityOf } from "#data/entities/traits/entityOf.ts"
import type { EntityWithBiology } from "#data/entities/traits/entityWithBiology.ts"
import type { EntityWithEdge } from "#data/entities/traits/entityWithEdge.ts"
import type { EntityWithEffects } from "#data/entities/traits/entityWithEffects.ts"
import type { EntityWithInitiative } from "#data/entities/traits/entityWithInitiative.ts"
import type { EntityWithMatrix } from "#data/entities/traits/entityWithMatrix.ts"
import type { EntityWithSkills } from "#data/entities/traits/entityWithSkills.ts"
import type { EntityWithText } from "#data/entities/traits/entityWithText.ts"
import type { FeatureFlagsData } from "#data/featureFlags/featureFlagsData.ts"
import type { LoanData } from "#data/finances/loanData.ts"
import type { NuyenLedgerEntry } from "#data/finances/nuyenLedgerEntry.ts"
import type { RunnerLifestyle } from "#data/finances/runnerLifestyle.ts"
import type { ItemCatalog } from "#data/items/itemUtils.ts"
import type { KarmaLedgerEntry } from "#data/karma/karmaLedgerEntry.ts"
import type { ComplexFormData } from "#data/magic/complexFormData.ts"
import type { SpellData } from "#data/magic/spellData.ts"
import type { SpiritData } from "#data/magic/spiritData.ts"
import type { SpriteData } from "#data/magic/spriteData.ts"
import type { TraditionData } from "#data/magic/traditionData.ts"
import type { MatrixGameState } from "#data/matrix/matrixGameState.ts"
import type { AdeptPowerData } from "#data/powers/adeptPowerData.ts"
import type { ReputationLedgerEntry } from "#data/reputation/reputationLedgerEntry.ts"

/** Sentinel `sinVersion` for a runner that has never had any migration applied to it. */
export const RUNNER_META_EPOCH = "1970-01-01T00:00:00.000Z"

/**
 * Metadata for tracking the migration state of a runner sheet.
 */
export interface RunnerMeta {
  /**
   * ISO 8601 timestamp identifying this runner's most recent successful migration run — see
   * `src/data/migrations/applyMigrations.ts`. Compared against each registered migration's `timestamp` to
   * decide which migrations still need to run; individual migrations never read or write it.
   */
  sinVersion: string
  /**
   * ISO 8601 timestamp of the app version (`src/data/migrations/appVersion.ts`'s `APP_VERSION`) that most
   * recently ran a migration against this runner, or `null` if none has. Informational only — it
   * plays no part in deciding which migrations run; see `sinVersion` for that.
   */
  appVersion: string | null
  /** ISO 8601 timestamp of the runner's most recent export, or `null` if it has never been exported. */
  lastExportDate: string | null
}

export const RunnerMetaSchema = z.object({
  sinVersion: z.string().default(RUNNER_META_EPOCH),
  appVersion: z.string().nullable().default(null),
  lastExportDate: z.string().nullable().default(null),
})

/** The fields only a Runner has. */
type EntityWithFieldsForRunner = {
  profile: {
    alias: string
    name: string
    archetype: null | string
    description: null | string
    personality: null | string
  }

  lifestyle: RunnerLifestyle

  karma: {
    total: number
    current: number
    /**
     * Append-only audit trail of karma earns and spends. One entry per
     * applied improvement and per Add Karma submit. Never edited or removed —
     * corrections happen via counter-entries.
     */
    log: KarmaLedgerEntry[]
  }

  reputation: {
    /**
     * Append-only audit trail of reputation changes. One entry per reputation
     * adjustment. Never edited or removed — corrections happen via counter-entries.
     */
    ledger: ReputationLedgerEntry[]
  }

  nuyen: {
    current: number
    loans: LoanData[]
    /** Every change to `current`, oldest first. */
    ledger: NuyenLedgerEntry[]
  }

  tradition: TraditionData | null

  /** Magician/Adept/Mystic Adept initiate grade. 0 until first Initiation. */
  initiateGrade: number
  /** Technomancer submersion grade. 0 until first Submersion. */
  submersionGrade: number

  /** Player-facing Matrix session state — Known Nodes, the Active Node, and running Programs/Agents. */
  gameState: {
    matrix: MatrixGameState
  }
}

/**
 * The root structure of a Shadowrun 4e runner sheet. Its `notes` are the free-form player notes shown on
 * the Notes page, and its `extendedTests` the long-term Extended Tests tracked there.
 */
export type RunnerData =
  & EntityOf<EntityKind.runner>
  & EntityWithText
  & Required<Pick<EntityWithText, "notes">>
  & EntityWithEffects
  & EntityWithMatrix
  & EntityWithAttrs
  & EntityWithDamage<DamageTrackKey>
  & EntityWithItems
  & EntityWithQualities
  & EntityWithSkills
  & EntityWithBiology
  & EntityWithFieldsForRunner
  & EntityWithEdge
  & EntityWithInitiative
  & CollectionOf<"spells", SpellData>
  & CollectionOf<"spirits", SpiritData>
  & CollectionOf<"sprites", SpriteData>
  & CollectionOf<"complexForms", ComplexFormData>
  & CollectionOf<"adeptPowers", AdeptPowerData>
  & CollectionOf<"contacts", ContactData>
  & CollectionOf<"extendedTests", ExtendedTestEntry>
  & {
    _meta_: RunnerMeta
    _data_: {
      featureFlags: FeatureFlagsData
      items: ItemCatalog
    }
  }

/**
 * The runner's item catalog (`RunnerData._data_.items`). `_data_` is generalized internal
 * storage — sibling to `_meta_` — and isn't meant to be reached into directly; call sites that
 * want the item catalog go through this instead.
 *
 * @param runner - the Runner whose items to read
 * @returns the Runner's item catalog, keyed by item id
 */
export function getItemCatalog(runner: Pick<RunnerData, "_data_">): ItemCatalog {
  return runner._data_.items
}

/**
 * Whether `entity` is a Runner. Narrows only to the Runner's identity, so it's safe on any Entity in scope.
 *
 * @param entity - any Entity
 * @returns `true` when `entity` has `kind: runner`
 */
export const isRunner = (entity: object): entity is EntityOf<EntityKind.runner> => {
  return "kind" in entity && entity.kind === EntityKind.runner
}
