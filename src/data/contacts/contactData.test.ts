import { describe, expect, it } from "vitest"

import { EntityKind } from "#data/entities/entityKind.ts"

import { ContactDataSchema } from "./contactData.ts"
import { ContactSkillType } from "./contactSkillData.ts"
import { FavourDirection } from "./favourData.ts"

const baseContact = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Fixer Sam",
  connection: 3,
  loyalty: 2,
}

describe.concurrent("ContactDataSchema", () => {
  it("makes a contact shared before Contacts were Entities a contact Entity", () => {
    // Arrange
    const { id: _id, ...contactWithoutId } = baseContact

    // Act
    const contact = ContactDataSchema.parse(contactWithoutId)

    // Assert
    expect(contact).toEqual({
      ...contactWithoutId,
      kind: EntityKind.contact,
      id: expect.any(String),
      contactSkills: [],
      favours: [],
    })
  })

  it("imports a contact's skills as contactSkills", () => {
    // Arrange
    const skill = { id: "00000000-0000-4000-8000-000000000002", name: "Pistols", type: ContactSkillType.keyActive }
    const input = { ...baseContact, skills: [skill] }

    // Act
    const contact = ContactDataSchema.parse(input)

    // Assert
    expect(contact.contactSkills).toEqual([skill])
    expect(contact).not.toHaveProperty("skills")
  })

  it("treats an imported skill without a type as a knowledge skill", () => {
    // Arrange
    const input = { ...baseContact, skills: [{ name: "Street Gangs" }] }

    // Act
    const contact = ContactDataSchema.parse(input)

    // Assert
    expect(contact.contactSkills).toEqual([{ id: expect.any(String), name: "Street Gangs", type: ContactSkillType.knowledge }])
  })

  it("keeps an imported skill's id and type", () => {
    // Arrange
    const skill = { id: "00000000-0000-4000-8000-000000000002", name: "Pistols", type: ContactSkillType.keyActive }
    const input = { ...baseContact, kind: EntityKind.contact, contactSkills: [skill] }

    // Act
    const contact = ContactDataSchema.parse(input)

    // Assert
    expect(contact.contactSkills).toEqual([skill])
  })

  it("imports rated knowledgeSkills as unrated knowledge skills", () => {
    // Arrange
    const input = { ...baseContact, knowledgeSkills: [{ name: "Street Gangs", rating: 3, specialization: "Halloweeners" }] }

    // Act
    const contact = ContactDataSchema.parse(input)

    // Assert
    expect(contact.contactSkills).toEqual([
      { id: expect.any(String), name: "Street Gangs", type: ContactSkillType.knowledge, specialization: "Halloweeners" },
    ])
    expect(contact).not.toHaveProperty("knowledgeSkills")
  })

  it("imports a favour without a rating at rating 1", () => {
    // Arrange
    const input = { ...baseContact, favours: [{ description: "Safehouse", direction: FavourDirection.runnerOwes }] }

    // Act
    const contact = ContactDataSchema.parse(input)

    // Assert
    expect(contact.favours).toEqual([{ description: "Safehouse", direction: FavourDirection.runnerOwes, rating: 1 }])
  })
})
