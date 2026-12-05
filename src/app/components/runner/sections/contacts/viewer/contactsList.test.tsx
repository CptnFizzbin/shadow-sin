import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { FC, PropsWithChildren } from "react"
import { describe, expect, it } from "vitest"

import type { ContactData } from "#data/contacts/contactData.ts"
import { ContactSkillType } from "#data/contacts/contactSkillData.ts"
import { FavourDirection } from "#data/contacts/favourData.ts"
import { EntityKind } from "#data/entities/entityKind.ts"
import { runnerDataFactory } from "#data/runner/runnerData.factory.ts"
import { ContactsSelectors } from "#state/runner/contacts/contacts.selector.ts"
import { useRunnerSelector } from "#state/runner/runnerStore.selectors.ts"
import { RunnerStoreProvider } from "#state/runner/runnerStoreProvider.tsx"
import { createRunnerStateStore } from "#state/runnerState.ts"

import { ContactsList } from "./contactsList.tsx"

const fixer: ContactData = {
  kind: EntityKind.contact,
  id: "00000000-0000-0000-0000-000000000001",
  name: "Mr. Johnson",
  connection: 4,
  loyalty: 3,
  contactSkills: [],
  favours: [],
}

// Mirrors how real parents (ContactsBuilderSection, the contacts route) wire
// ContactsList: they own the store subscription and pass the live list down,
// so this small wrapper keeps the list's `contacts` prop bound to the store.
const LiveContactsList: FC = () => {
  const contacts = useRunnerSelector(ContactsSelectors.selectAll)
  return <ContactsList contacts={contacts} />
}

function renderWithContacts(contacts: ContactData[]) {
  const runnerData = runnerDataFactory({ afterBuild: (data) => {
    data.contacts = contacts
  } })
  const store = createRunnerStateStore({ mode: "viewer", runner: runnerData })

  const Wrapper: FC<PropsWithChildren> = ({ children }) => (
    <RunnerStoreProvider store={store}>{children}</RunnerStoreProvider>
  )

  render(<LiveContactsList />, { wrapper: Wrapper })

  return store
}

describe("ContactsList", () => {
  it("shows contacts passed in", () => {
    // Arrange / Act
    renderWithContacts([fixer])

    // Assert
    expect(screen.getByText("Mr. Johnson")).toBeDefined()
  })

  it("adding a contact dispatches addContact with a generated id and updates the store", async () => {
    // Arrange
    const store = renderWithContacts([])

    // Act
    fireEvent.click(screen.getByRole("button", { name: /add contact/i }))
    const dialog = await screen.findByRole("dialog", { name: "Add Contact" })
    fireEvent.change(within(dialog).getByLabelText(/^name/i), {
      target: { value: "Fixer Sam" },
    })
    fireEvent.click(within(dialog).getByRole("button", { name: /save/i }))

    // Assert: state updated...
    await waitFor(() => expect(store.getState().runner.contacts).toHaveLength(1))
    expect(store.getState().runner.contacts[0].name).toBe("Fixer Sam")
    expect(store.getState().runner.contacts[0].id).not.toBe("")
    // ...and the UI re-rendered off that same state.
    expect(await screen.findByText("Fixer Sam")).toBeDefined()
  })

  it("adding key active and knowledge skills and a rated favour on the contact form persists both", async () => {
    // Arrange
    const store = renderWithContacts([])

    // Act
    fireEvent.click(screen.getByRole("button", { name: /add contact/i }))
    const dialog = await screen.findByRole("dialog", { name: "Add Contact" })
    fireEvent.change(within(dialog).getByLabelText(/^name/i), {
      target: { value: "Fixer Sam" },
    })

    fireEvent.click(within(dialog).getByRole("button", { name: /add key active skill/i }))
    fireEvent.change(within(dialog).getByLabelText(/^skill/i), {
      target: { value: "Pistols" },
    })

    fireEvent.click(within(dialog).getByRole("button", { name: /add knowledge skill/i }))
    fireEvent.change(within(dialog).getAllByLabelText(/^skill/i)[1], {
      target: { value: "Street Gangs" },
    })

    fireEvent.click(within(dialog).getByRole("button", { name: /add favour/i }))
    fireEvent.change(within(dialog).getByLabelText(/^description/i), {
      target: { value: "Owes for a smuggling run" },
    })
    fireEvent.change(within(dialog).getByLabelText(/^rating/i), {
      target: { value: "3" },
    })

    fireEvent.click(within(dialog).getByRole("button", { name: /save/i }))

    // Assert
    await waitFor(() => expect(store.getState().runner.contacts).toHaveLength(1))
    const [contact] = store.getState().runner.contacts
    expect(contact.contactSkills).toEqual([
      { id: expect.any(String), name: "Pistols", type: ContactSkillType.keyActive },
      { id: expect.any(String), name: "Street Gangs", type: ContactSkillType.knowledge },
    ])
    expect(contact.favours).toEqual([
      { description: "Owes for a smuggling run", direction: FavourDirection.contactOwes, rating: 3 },
    ])
  })

  it("removing a contact, once confirmed, dispatches removeContact and updates the store", async () => {
    // Arrange
    const store = renderWithContacts([fixer])

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Remove" }))
    fireEvent.click(await screen.findByRole("button", { name: "Remove" }))

    // Assert: state updated...
    await waitFor(() => expect(store.getState().runner.contacts).toHaveLength(0))
    // ...and the UI re-rendered off that same state.
    expect(screen.queryByText("Mr. Johnson")).toBeNull()
  })

  it("opens the legwork dialog with the GM and Player dice pools", async () => {
    // Arrange
    renderWithContacts([fixer])

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Legwork" }))
    const dialog = await screen.findByRole("dialog", { name: "Legwork: Mr. Johnson" })

    // Assert: GM pool is Connection + Connection
    expect(within(dialog).getByText("Contact Knowledge Test")).toBeDefined()
    expect(within(dialog).getAllByText("Connection")).toHaveLength(2)

    // Assert: Player pool is Charisma + Etiquette + Loyalty. Only the
    // defaulting (negative-size) group is a penalty, so DicePool shows it
    // twice — once as an always-visible chip, once in the expanded ledger;
    // the positive-size groups and the pool's own name only ever appear once.
    expect(within(dialog).getByText("Legwork Test")).toBeDefined()
    expect(within(dialog).getByText("CHA")).toBeDefined()
    expect(within(dialog).getAllByText("Etiquette - Defaulting")).toHaveLength(2)
    expect(within(dialog).getByText("Loyalty")).toBeDefined()
  })
})
