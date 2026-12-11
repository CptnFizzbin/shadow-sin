import type { AnyCharacterMigration } from "./characterMigration.ts"
import v20250101_00_normalizeOldFormatCharacter from "./steps/20250101_00_normalizeOldFormatCharacter.ts"
import v20250801_00_addSpellThreshold from "./steps/20250801_00_addSpellThreshold.ts"
import v20251001_00_addLoanIdAndInterestRate from "./steps/20251001_00_addLoanIdAndInterestRate.ts"
import v20260416_00_addVehicleCategory from "./steps/20260416_00_addVehicleCategory.ts"
import v20260417_00_setDefaultEquippedWeapons from "./steps/20260417_00_setDefaultEquippedWeapons.ts"
import v20260418_00_addMeta from "./steps/20260418_00_addMeta.ts"
import v20260419_00_removeVersionField from "./steps/20260419_00_removeVersionField.ts"
import v20260423_00_addKarma from "./steps/20260423_00_addKarma.ts"
import v20260424_00_addSpiritsArray from "./steps/20260424_00_addSpiritsArray.ts"
import v20260425_00_addSpiritDamage from "./steps/20260425_00_addSpiritDamage.ts"
import v20260502_00_splitPainToleranceEffects from "./steps/20260502_00_splitPainToleranceEffects.ts"
import v20260503_00_nestSpellDrain from "./steps/20260503_00_nestSpellDrain.ts"
import v20260509_00_renameBookSR20AtoSR4A from "./steps/20260509_00_renameBookSR20AtoSR4A.ts"
import v20260510_00_renameAdeptPowersToPowers from "./steps/20260510_00_renameAdeptPowersToPowers.ts"
import v20260511_00_addMissingWeaponSkill from "./steps/20260511_00_addMissingWeaponSkill.ts"
import v20260517_00_addFeatureFlags from "./steps/20260517_00_addFeatureFlags.ts"
import v20260521_00_addKarmaLog from "./steps/20260521_00_addKarmaLog.ts"
import v20260712_00_normalizeNullableFields from "./steps/20260712_00_normalizeNullableFields.ts"
import v20260716_00_addMagicAdvancementGrades from "./steps/20260716_00_addMagicAdvancementGrades.ts"
import v20260806_00_addSpriteDamage from "./steps/20260806_00_addSpriteDamage.ts"
import v20260807_00_flattenVehicleDamage from "./steps/20260807_00_flattenVehicleDamage.ts"
import v20260808_00_pruneLegacyMetaFields from "./steps/20260808_00_pruneLegacyMetaFields.ts"
import v20260809_00_addMatrixNode from "./steps/20260809_00_addMatrixNode.ts"
import v20260809_01_normalizeArmorRating from "./steps/20260809_01_normalizeArmorRating.ts"
import v20260809_02_addMatrixGameState from "./steps/20260809_02_addMatrixGameState.ts"
import v20260821_00_addEntityKind from "./steps/20260821_00_addEntityKind.ts"
import v20260823_00_addRunnerName from "./steps/20260823_00_addRunnerName.ts"
import v20260823_01_moveItems from "./steps/20260823_01_moveItems.ts"
import v20260823_02_nestItemAttachment from "./steps/20260823_02_nestItemAttachment.ts"
import v20260823_03_pruneNullUuidChildIds from "./steps/20260823_03_pruneNullUuidChildIds.ts"
import v20260823_04_addQualityIds from "./steps/20260823_04_addQualityIds.ts"
import v20260823_05_dropIncompleteQualitySource from "./steps/20260823_05_dropIncompleteQualitySource.ts"
import v20260827_00_addReputationLedger from "./steps/20260827_00_addReputationLedger.ts"
import v20260830_00_normalizeSinRating from "./steps/20260830_00_normalizeSinRating.ts"
import v20260830_01_normalizeLicenseRating from "./steps/20260830_01_normalizeLicenseRating.ts"
import v20260830_02_normalizeLanguageSkillRating from "./steps/20260830_02_normalizeLanguageSkillRating.ts"
import v20260907_00_normalizeReputations from "./steps/20260907_00_normalizeReputations.ts"
import v20260913_00_fixMalformedInnateQualityIds from "./steps/20260913_00_fixMalformedInnateQualityIds.ts"
import v20260913_01_zeroPixieInnateQualityCost from "./steps/20260913_01_zeroPixieInnateQualityCost.ts"
import v20260914_00_addExtendedTests from "./steps/20260914_00_addExtendedTests.ts"
import v20261025_00_splitContactSkills from "./steps/20261025_00_splitContactSkills.ts"
import v20261030_00_repairAgentStats from "./steps/20261030_00_repairAgentStats.ts"
import v20261031_00_addKnowledgeLanguageSkillIds from "./steps/20261031_00_addKnowledgeLanguageSkillIds.ts"
import v20261106_00_moveLifestyleToRunner from "./steps/20261106_00_moveLifestyleToRunner.ts"
import v20261108_00_equipImplants from "./steps/20261108_00_equipImplants.ts"
import v20261108_01_addSpellSustainTarget from "./steps/20261108_01_addSpellSustainTarget.ts"
import v20261114_00_replaceEquippedStashedWithState from "./steps/20261114_00_replaceEquippedStashedWithState.ts"
import v20261115_00_addNotes from "./steps/20261115_00_addNotes.ts"
import v20261118_00_addSpellSustainedBy from "./steps/20261118_00_addSpellSustainedBy.ts"
import v20261120_00_flattenFeatureFlags from "./steps/20261120_00_flattenFeatureFlags.ts"
import v20261130_00_renameMatrixNodeStatsToAttributes from "./steps/20261130_00_renameMatrixNodeStatsToAttributes.ts"
import v20261130_01_moveItemMatrixToMatrixField from "./steps/20261130_01_moveItemMatrixToMatrixField.ts"
import v20261203_00_addFavourRating from "./steps/20261203_00_addFavourRating.ts"
import v20261204_00_addItemCharges from "./steps/20261204_00_addItemCharges.ts"
import v20261204_01_addActiveCommlink from "./steps/20261204_01_addActiveCommlink.ts"
import v20261204_02_moveVehicleStatsToAttributes from "./steps/20261204_02_moveVehicleStatsToAttributes.ts"
import v20261205_00_backfillVehicleDamage from "./steps/20261205_00_backfillVehicleDamage.ts"
import v20261205_01_renameArmorDamage from "./steps/20261205_01_renameArmorDamage.ts"
import v20261205_02_renameSpellTypeAndDamage from "./steps/20261205_02_renameSpellTypeAndDamage.ts"
import v20261205_03_renameQualityTypeToPolarity from "./steps/20261205_03_renameQualityTypeToPolarity.ts"
import v20261205_04_dropAdeptPowerType from "./steps/20261205_04_dropAdeptPowerType.ts"
import v20261205_05_renameForceToRating from "./steps/20261205_05_renameForceToRating.ts"
import v20261205_06_backfillVehicleDamage from "./steps/20261205_06_backfillVehicleDamage.ts"
import v20261205_07_splitCommlinkFromDevice from "./steps/20261205_07_splitCommlinkFromDevice.ts"
import v20261205_08_makeContactsEntities from "./steps/20261205_08_makeContactsEntities.ts"
import v20261205_09_renameContactSkills from "./steps/20261205_09_renameContactSkills.ts"
import v20261205_10_renameAdeptPowers from "./steps/20261205_10_renameAdeptPowers.ts"
import v20261205_11_storeSpiritCritterPowers from "./steps/20261205_11_storeSpiritCritterPowers.ts"
import v20261207_00_addNuyenLedger from "./steps/20261207_00_addNuyenLedger.ts"
import v20261211_00_scopeItemAttrModsToRunner from "./steps/20261211_00_scopeItemAttrModsToRunner.ts"

export const migrations: AnyCharacterMigration[] = [
  v20250101_00_normalizeOldFormatCharacter,
  v20250801_00_addSpellThreshold,
  v20251001_00_addLoanIdAndInterestRate,
  v20260416_00_addVehicleCategory,
  v20260417_00_setDefaultEquippedWeapons,
  v20260418_00_addMeta,
  v20260419_00_removeVersionField,
  v20260423_00_addKarma,
  v20260424_00_addSpiritsArray,
  v20260425_00_addSpiritDamage,
  v20260502_00_splitPainToleranceEffects,
  v20260503_00_nestSpellDrain,
  v20260509_00_renameBookSR20AtoSR4A,
  v20260510_00_renameAdeptPowersToPowers,
  v20260511_00_addMissingWeaponSkill,
  v20260517_00_addFeatureFlags,
  v20260521_00_addKarmaLog,
  v20260712_00_normalizeNullableFields,
  v20260716_00_addMagicAdvancementGrades,
  v20260806_00_addSpriteDamage,
  v20260807_00_flattenVehicleDamage,
  v20260808_00_pruneLegacyMetaFields,
  v20260809_00_addMatrixNode,
  v20260809_01_normalizeArmorRating,
  v20260809_02_addMatrixGameState,
  v20260821_00_addEntityKind,
  v20260823_00_addRunnerName,
  v20260823_01_moveItems,
  v20260823_02_nestItemAttachment,
  v20260823_03_pruneNullUuidChildIds,
  v20260823_04_addQualityIds,
  v20260823_05_dropIncompleteQualitySource,
  v20260827_00_addReputationLedger,
  v20260830_00_normalizeSinRating,
  v20260830_01_normalizeLicenseRating,
  v20260830_02_normalizeLanguageSkillRating,
  v20260907_00_normalizeReputations,
  v20260913_00_fixMalformedInnateQualityIds,
  v20260913_01_zeroPixieInnateQualityCost,
  v20260914_00_addExtendedTests,
  v20261025_00_splitContactSkills,
  v20261030_00_repairAgentStats,
  v20261031_00_addKnowledgeLanguageSkillIds,
  v20261106_00_moveLifestyleToRunner,
  v20261108_00_equipImplants,
  v20261108_01_addSpellSustainTarget,
  v20261114_00_replaceEquippedStashedWithState,
  v20261115_00_addNotes,
  v20261118_00_addSpellSustainedBy,
  v20261120_00_flattenFeatureFlags,
  v20261130_00_renameMatrixNodeStatsToAttributes,
  v20261130_01_moveItemMatrixToMatrixField,
  v20261203_00_addFavourRating,
  v20261204_00_addItemCharges,
  v20261204_01_addActiveCommlink,
  v20261204_02_moveVehicleStatsToAttributes,
  v20261205_00_backfillVehicleDamage,
  v20261205_01_renameArmorDamage,
  v20261205_02_renameSpellTypeAndDamage,
  v20261205_03_renameQualityTypeToPolarity,
  v20261205_04_dropAdeptPowerType,
  v20261205_05_renameForceToRating,
  v20261205_06_backfillVehicleDamage,
  v20261205_07_splitCommlinkFromDevice,
  v20261205_08_makeContactsEntities,
  v20261205_09_renameContactSkills,
  v20261205_10_renameAdeptPowers,
  v20261205_11_storeSpiritCritterPowers,
  v20261207_00_addNuyenLedger,
  v20261211_00_scopeItemAttrModsToRunner,
]

migrations.forEach((migration, index) => {
  const previous = migrations[index - 1]
  if (previous && new Date(migration.timestamp).getTime() <= new Date(previous.timestamp).getTime()) {
    throw new Error(
      `Invalid migration order: "${previous.timestamp}" must be strictly before "${migration.timestamp}" `
      + `(declaration order must match ascending timestamp order).`,
    )
  }
})

export const LATEST_MIGRATION_TIMESTAMP: string = migrations[migrations.length - 1].timestamp

export function isFullyMigrated(sinVersion: string): boolean {
  return new Date(sinVersion).getTime() >= new Date(LATEST_MIGRATION_TIMESTAMP).getTime()
}
