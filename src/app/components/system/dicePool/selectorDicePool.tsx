import type { DicePoolData } from "#rules/dicePool/dicePoolData.tsx"
import type { EntityScope } from "#state/entityScope.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"

import { DicePool } from "./dicePool.tsx"

export interface SelectorDicePoolProps<TOptions extends object> {
  /** Selector producing the pool to show. */
  selector: (state: EntityScope, options: TOptions) => DicePoolData
  /** Options passed to `selector`; omit for a selector that takes none. */
  options?: TOptions
  /** Replaces the pool's own label. */
  label?: string
}

/** A `DicePool` fed by a Runner dice-pool selector. */
export const SelectorDicePool = <TOptions extends object = object>(
  { selector, options, label }: SelectorDicePoolProps<TOptions>,
) => {
  const pool = useRunnerSelector((state: EntityScope) => selector(state, options ?? ({} as TOptions)))
  return <DicePool pool={label === undefined ? pool : { ...pool, label }} />
}
