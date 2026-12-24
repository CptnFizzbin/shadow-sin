import fizzbin from "@cptn-fizzbin/eslint-plugin"
import type { Linter } from "eslint"
import { defineConfig } from "eslint/config"

// Each src/ section has its own alias (#data/, #rules/, ...) standing in for its future package name.
const sectionAliasPattern = {
  regex: "^#/(common|data|rules|state|ui|forms|app)/",
  message: "Import a section through its own alias (e.g. #data/...), not #/<section>/....",
}

const sections = ["common", "data", "rules", "state", "ui", "forms", "app"] as const
type Section = typeof sections[number]

// The section layering from docs/features/0022-src-sections.md: the sections each section may import and the
// third-party packages it may not use.
const reduxPackages = ["@reduxjs", "react-redux", "reselect"]
const noUiPackages = ["react", "react-dom", "@mui", "@tanstack", ...reduxPackages]

const sectionLayering: Record<Section, { allowedSections: Section[], bannedPackages: string[] }> = {
  common: { allowedSections: [], bannedPackages: [...noUiPackages] },
  data: { allowedSections: ["common"], bannedPackages: [...noUiPackages] },
  rules: { allowedSections: ["data", "common"], bannedPackages: [...noUiPackages] },
  state: { allowedSections: ["rules", "data", "common"], bannedPackages: ["@mui"] },
  ui: { allowedSections: ["common"], bannedPackages: [...reduxPackages, "@tanstack/react-router", "@tanstack/router-core"] },
  forms: { allowedSections: ["ui", "state", "rules", "data", "common"], bannedPackages: [] },
  app: { allowedSections: ["forms", "ui", "state", "rules", "data", "common"], bannedPackages: [] },
}

const sectionLayeringConfigs = sections.map((section): Linter.Config => {
  const { allowedSections, bannedPackages } = sectionLayering[section]
  const forbiddenSections = sections.filter((other) => other !== section && !allowedSections.includes(other))
  const patterns = [
    sectionAliasPattern,
    ...(forbiddenSections.length > 0
      ? [{
        regex: `^#(${forbiddenSections.join("|")})/`,
        message: `The ${section} section may import only ${allowedSections.join(", ") || "no other section"} (docs/features/0022-src-sections.md).`,
      }]
      : []),
    ...(bannedPackages.length > 0
      ? [{
        regex: `^(${bannedPackages.map((name) => name.replaceAll("/", "\\/")).join("|")})(\\/|$)`,
        message: `The ${section} section may not use ${bannedPackages.join(", ")} (docs/features/0022-src-sections.md).`,
      }]
      : []),
  ]
  return {
    files: [`src/${section}/**`],
    rules: { "no-restricted-imports": ["error", { patterns }] },
  }
})

export default defineConfig([
  ...fizzbin.customize({
    // Route files follow TanStack Router naming and migration steps are named after their schema version.
    filenames: { ignore: ["**/routes/**", "**/data/migrations/steps/**"] },
  }),
  ...fizzbin.configs.browser.map((config) => ({ ...config, files: ["src/**"] })),
  {
    languageOptions: {
      // __APP_VERSION__ is a build-time constant injected by vite.config.ts's `define` — see
      // src/data/migrations/appVersion.ts and src/viteEnv.d.ts.
      globals: { __APP_VERSION__: "readonly" },
    },
    rules: {
      "require-await": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@stylistic/member-delimiter-style": ["error", {
        multiline: { delimiter: "none" },
        singleline: { delimiter: "comma", requireLast: false },
      }],
      "no-restricted-imports": ["error", { patterns: [sectionAliasPattern] }],
      "import-x/no-named-as-default-member": "off",
    },
  },
  {
    // Namespaced selector catalogs (see docs/adr/0014-selector-input-decomposition.md) rely on
    // the TS `namespace` construct so members can reference each other by bare identifier without
    // clashing with the legacy top-level selectors kept in the same file. That's also why
    // `no-shadow` is off here: a namespace member deliberately reusing a legacy selector's name
    // (e.g. `ProfileSelectors.selectLifestyle` alongside the module-level `selectLifestyle`) is
    // the intended shape, not an accidental shadow.
    files: [
      "**/*.selectors.ts",
      "**/*.selector.ts",
    ],
    rules: {
      "@typescript-eslint/no-namespace": "off",
      "no-shadow": "off",
    },
  },
  ...sectionLayeringConfigs,
  ...fizzbin.configs.node.map((config) => ({
    ...config,
    files: [
      "./env.node.ts",
      "./vite.config.ts",
      "./vitest.config.ts",
      "./eslint.config.ts",
      ".agents/scripts/**/*.ts",
      ".agents/cli/**/*.ts",
    ],
  })),
])
