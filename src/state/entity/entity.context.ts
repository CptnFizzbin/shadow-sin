import { createContext } from "react"

import type { EntityData } from "#data/entities/entityData.ts"

/**
 * The Entity currently in scope for `useEntitySelector`, or `null` outside an Entity scope.
 * Callers narrow to whatever trait(s) their selector's `TState` needs (`EntityWithAttrs`, ...),
 * the same way `useRunnerSelector` narrows `RunnerData`.
 */
export const EntityContext = createContext<EntityData | null>(null)
