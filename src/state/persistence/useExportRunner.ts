import { downloadTextFile, runnerDataToYaml, toFileNameSlug } from "#data/exportImport/exportUtils.ts"
import { recordLastExport } from "#state/runner/meta/meta.actions.ts"
import { useRunnerStoreDispatch } from "#state/runner/runnerStore.dispatch.ts"
import { useRunnerStateStore } from "#state/runnerState.ts"

/**
 * Returns a function that downloads the open Runner as a `.sin` file and records the export
 * time in the Runner's metadata.
 *
 * @returns a function that performs the export when called
 */
export const useExportRunner = (): (() => void) => {
  const store = useRunnerStateStore()
  const dispatch = useRunnerStoreDispatch()

  return () => {
    const isoTimestamp = new Date().toISOString()
    const isoDate = isoTimestamp.slice(0, 10)

    const runnerData = store.getState().runner
    const sanitizedName = toFileNameSlug(runnerData.profile.alias || runnerData.profile.name || "runner")

    // The exported file should record this export as its own last-export date,
    // not the one from before this export ran.
    const yamlContent = runnerDataToYaml({
      ...runnerData,
      _meta_: { ...runnerData._meta_, lastExportDate: isoTimestamp },
    })

    downloadTextFile(yamlContent, `${sanitizedName}.${isoDate}.sin`)
    dispatch(recordLastExport(isoTimestamp))
  }
}
