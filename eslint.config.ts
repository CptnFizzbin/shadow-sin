import importAlias from "@dword-design/eslint-plugin-import-alias"
import js from "@eslint/js"
import stylistic from "@stylistic/eslint-plugin"
import type { Linter } from "eslint"
import { defineConfig } from "eslint/config"
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript"
import checkFile from "eslint-plugin-check-file"
import { importX } from "eslint-plugin-import-x"
import pluginReact from "eslint-plugin-react"
import reactHooks from "eslint-plugin-react-hooks"
import globals from "globals"
import tseslint from "typescript-eslint"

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
  tseslint.configs.recommended,
  pluginReact.configs.flat.recommended,
  reactHooks.configs.flat.recommended,
  js.configs.recommended,
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  importAlias.configs.recommended,
  stylistic.configs.customize({
    indent: 2,
    quotes: "double",
    semi: false,
    jsx: true,
    arrowParens: true,
    braceStyle: "1tbs",
  }),
  {
    plugins: {
      "check-file": checkFile,
    },
    languageOptions: {
      // __APP_VERSION__ is a build-time constant injected by vite.config.ts's `define` — see
      // src/data/migrations/appVersion.ts and src/viteEnv.d.ts.
      globals: { ...globals.browser, __APP_VERSION__: "readonly" },
      parserOptions: {
        projectService: true,
      },
    },
    settings: {
      "import-x/resolver-next": [createTypeScriptImportResolver()],
      "react": {
        // "detect" uses context.getFilename() which was removed in ESLint 10.
        // Update this when eslint-plugin-react adds ESLint 10 support.
        version: "19.0",
      },
    },
    rules: {
      ...{ // eslint-plugin-check-file rules
        "check-file/filename-naming-convention": [
          "error",
          {
            "**/*.{ts,tsx}": "CAMEL_CASE",
          },
          {
            ignoreMiddleExtensions: true,
          },
        ],
      },

      ...{ // builtin eslint rules
        "default-case": "error",
        "default-case-last": "error",
        "eqeqeq": ["error", "always"],
        "max-classes-per-file": ["error", 1],
        "max-depth": ["error", 4],
        "no-eval": "error",
        "no-inner-declarations": "error",
        "no-restricted-syntax": [
          "error",
          {
            selector: "TSAsExpression > TSAsExpression[typeAnnotation.type=\"TSUnknownKeyword\"]",
            message:
              "Do not use \"as unknown as T\" (double type assertion) — it bypasses structural checks entirely. "
              + "See AGENTS.md § Type assertions for alternatives.",
          },
        ],
        "no-shadow": "error",
        "no-unused-vars": "off",
        "require-await": "error",
        "unicode-bom": ["error", "never"],
      },

      ...{ // @typescript-eslint rules
        "@typescript-eslint/consistent-type-exports": "error",
        "@typescript-eslint/consistent-type-imports": "error",
        "@typescript-eslint/no-empty-object-type": "off",
        "@typescript-eslint/no-unused-vars": ["error", {
          ignoreRestSiblings: true,
          argsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        }],
        "@typescript-eslint/switch-exhaustiveness-check": ["error", {
          allowDefaultCaseForExhaustiveSwitch: true,
          considerDefaultExhaustiveForUnions: true,
          requireDefaultForNonUnion: true,
        }],

        // conflicts with TypeScript's function overloads
        "no-redeclare": "off",
        "default-case": "off",
      },

      ...{ // import-alias rules
        "@dword-design/import-alias/prefer-alias": "error",
        "no-restricted-imports": ["error", { patterns: [sectionAliasPattern] }],
      },

      ...{ // eslint-plugin-import-x rules
        "import-x/consistent-type-specifier-style": ["error", "prefer-top-level"],
        "import-x/default": "off",
        "import-x/extensions": ["error", "ignorePackages", { fix: true }],
        "import-x/no-cycle": "error",
        "import-x/no-named-as-default-member": "off",
        "import-x/first": "error",
        "import-x/newline-after-import": "error",
        "import-x/no-duplicates": "error",
        "import-x/order": [
          "error",
          {
            "pathGroups": [
              {
                pattern: "(#/**|#*/**)",
                group: "internal",
              },
            ],
            "groups": [
              "builtin",
              "external",
              "internal",
              ["parent", "sibling"],
              "index",
            ],
            "newlines-between": "always",
            "distinctGroup": true,
            "alphabetize": {
              order: "asc",
              orderImportKind: "asc",
            },
          },
        ],
      },

      ...{ // eslint-plugin-react rules
        "react/no-children-prop": "off",
        "react/no-unescaped-entities": "off",
        "react/react-in-jsx-scope": "off",
      },

      ...{ // @stylistic rules
        "@stylistic/jsx-one-expression-per-line": "off",
        "@stylistic/operator-linebreak": [
          "error", "before", {
            overrides: {
              "=": "after",
              "+=": "after",
              "-=": "after",
              "*=": "after",
            },
          }],
      },
    },
  },
  {
    files: [
      "src/app/routes/**",
      "src/data/migrations/steps/**",
    ],
    rules: {
      "check-file/filename-naming-convention": "off",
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
  {
    // Workspace packages are self-contained units: they may not reach back into the app's sections or depend on MUI.
    files: ["packages/**"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          { regex: "^#", message: "A workspace package may not import app code; it may use only its own files and its declared dependencies." },
          { group: ["@mui/*"], message: "A headless package may not depend on MUI." },
        ],
      }],
    },
  },
  {
    files: [
      "./env.node.ts",
      "./vite.config.ts",
      "./vitest.config.ts",
      "./eslint.config.ts",
      ".agents/scripts/**/*.ts",
      ".agents/cli/**/*.ts",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
])
