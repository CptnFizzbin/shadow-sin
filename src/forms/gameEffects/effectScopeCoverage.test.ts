import { describe, expect, it } from "vitest"

import { isSameScopeSelection, scopeCoverage, scopePresets, scopeSchematicBoxes } from "./effectScopeCoverage.ts"

describe.concurrent("scopeCoverage", () => {
  it("covers only the granting Item when the Scope is omitted", () => {
    // Act / Assert
    expect(scopeCoverage(undefined)).toEqual(["self"])
  })

  it("covers the Item and what is inside it for descendants of self", () => {
    // Act / Assert
    expect(scopeCoverage({ relativeTo: "self", relation: "descendants" })).toEqual(["self", "children"])
  })

  it("covers every box above for ancestors of self", () => {
    // Act / Assert
    expect(scopeCoverage({ relativeTo: "self", relation: "ancestors" })).toEqual(["self", "parent", "root"])
  })

  it("covers everything below the parent, including siblings, for descendants of parent", () => {
    // Act
    const covered = scopeCoverage({ relativeTo: "parent", relation: "descendants" })

    // Assert
    expect([...covered].sort()).toEqual(["children", "parent", "self", "siblings"])
  })

  it("covers every box for a Scope relative to the Runner", () => {
    // Act / Assert
    expect(scopeCoverage({ relativeTo: "runner" })).toEqual(scopeSchematicBoxes)
  })

  it("matches a preset to a stored Scope that leaves defaults omitted", () => {
    // Arrange
    const selfPreset = scopePresets.find((preset) => preset.label === "This item")

    // Act / Assert
    expect(isSameScopeSelection({}, selfPreset?.scope)).toBe(true)
    expect(isSameScopeSelection({ relativeTo: "parent" }, selfPreset?.scope)).toBe(false)
  })
})
