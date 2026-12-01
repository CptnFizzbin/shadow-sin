import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { AttributeCatalog } from "#data/attributes/attributeCatalog.ts"
import { AttributeKey } from "#data/attributes/attributeKey.ts"
import { ThemeWrapper } from "#testUtils/renderUtils.tsx"

import { CardElementAttributeBlock } from "./cardElementAttributeBlock.tsx"

const values: AttributeCatalog = {
  body: 3,
  agility: 4,
  reaction: 5,
  strength: 2,
  charisma: 0,
  intuition: 3,
  logic: 0,
  willpower: 0,
  edge: 0,
  essence: 0,
  magic: 6,
  resonance: 0,
  firewall: 0,
  response: 0,
  signal: 0,
  system: 0,
}

describe("CardElementAttributeBlock", () => {
  it("renders a row per group, in group order", () => {
    // Arrange / Act
    const { container } = render(
      <CardElementAttributeBlock
        values={values}
        groups={[
          [AttributeKey.body, AttributeKey.agility, AttributeKey.reaction, AttributeKey.strength],
          [AttributeKey.magic],
        ]}
      />,
      { wrapper: ThemeWrapper },
    )

    // Assert
    const rows = Array.from((container.firstChild as HTMLElement).children)
    expect(rows).toHaveLength(2)
    expect(rows[0].textContent).toBe("BOD3AGI4REA5STR2")
    expect(rows[1].textContent).toBe("MAG6")
  })

  it("omits zero-valued attributes within a group", () => {
    // Arrange / Act
    render(
      <CardElementAttributeBlock
        values={values}
        groups={[[AttributeKey.charisma, AttributeKey.intuition, AttributeKey.logic]]}
      />,
      { wrapper: ThemeWrapper },
    )

    // Assert
    expect(screen.getByText("INT").nextElementSibling?.textContent).toBe("3")
    expect(screen.queryByText("CHA")).toBeNull()
    expect(screen.queryByText("LOG")).toBeNull()
    expect(screen.queryByText("0")).toBeNull()
  })
})
