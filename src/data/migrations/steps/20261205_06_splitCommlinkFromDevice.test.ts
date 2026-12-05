import { describe, expect, it } from "vitest"

import migration from "./20261205_06_splitCommlinkFromDevice.ts"

describe.concurrent("splitCommlinkFromDevice", () => {
  it("renames a Commlink's model and operating system fields", () => {
    // Arrange
    const character = {
      _data_: {
        items: { comm: { itemType: "device", deviceType: "commlink", deviceModel: "Erika Elite", deviceOS: "Iris Orb" } },
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.comm).toEqual({
      itemType: "device",
      deviceType: "commlink",
      model: "Erika Elite",
      operatingSystem: "Iris Orb",
    })
  })

  it("moves a Commlink's custom device type into its notes", () => {
    // Arrange
    const character = {
      _data_: {
        items: { comm: { itemType: "device", deviceType: "commlink", customDeviceType: "Sensor", notes: "Spare" } },
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.comm).toEqual({
      itemType: "device",
      deviceType: "commlink",
      notes: "Spare\nDevice type: Sensor",
    })
  })

  it.each([
    { deviceType: "other", case: "an \"other\" Device" },
    { deviceType: undefined, case: "a Device with no device type" },
  ])("moves the model and operating system of $case into its notes", ({ deviceType }) => {
    // Arrange
    const character = {
      _data_: {
        items: {
          drone: { itemType: "device", deviceType, customDeviceType: "Sensor", deviceModel: "Mk II", deviceOS: "Nix" },
        },
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.drone).toEqual({
      itemType: "device",
      deviceType,
      customDeviceType: "Sensor",
      notes: "Model: Mk II\nOperating system: Nix",
    })
  })

  it("drops blank values instead of adding them to notes", () => {
    // Arrange
    const character = {
      _data_: {
        items: {
          comm: { itemType: "device", deviceType: "commlink", customDeviceType: "" },
          other: { itemType: "device", deviceType: "other", deviceModel: "", deviceOS: " " },
        },
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items).toEqual({
      comm: { itemType: "device", deviceType: "commlink" },
      other: { itemType: "device", deviceType: "other" },
    })
  })

  it("drops the derived Data Processing and Program Slots fields", () => {
    // Arrange
    const character = {
      _data_: {
        items: { comm: { itemType: "device", deviceType: "commlink", dataProcessing: 4, programSlots: 6 } },
      },
    }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.comm).toEqual({ itemType: "device", deviceType: "commlink" })
  })

  it("leaves Items other than Devices alone", () => {
    // Arrange
    const character = { _data_: { items: { car: { itemType: "vehicle", model: "Americar", deviceModel: "x" } } } }

    // Act
    const result = migration.up(character)

    // Assert
    expect(result._data_?.items?.car).toEqual({ itemType: "vehicle", model: "Americar", deviceModel: "x" })
  })

  it("is idempotent", () => {
    // Arrange
    const character = {
      _data_: {
        items: {
          comm: { itemType: "device", deviceType: "commlink", deviceModel: "Erika", customDeviceType: "Sensor" },
          other: { itemType: "device", deviceType: "other", deviceModel: "Mk II" },
        },
      },
    }

    // Act
    const once = migration.up(character)
    const twice = migration.up(once)

    // Assert
    expect(twice).toEqual(once)
  })
})
