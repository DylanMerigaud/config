import js from "@eslint/js";
import prettierConfig from "eslint-config-prettier";
import checkFilePlugin from "eslint-plugin-check-file";
import eslintComments from "eslint-plugin-eslint-comments";
import importPlugin from "eslint-plugin-import";
import noRelativeImportPaths from "eslint-plugin-no-relative-import-paths";
import tseslint from "typescript-eslint";
import { type TSESLint } from "@typescript-eslint/utils";

import { customRules } from "../rules/index.js";

export type BaseOptions = {
  /**
   * Root directory the TypeScript project service resolves from. Pass
   * `import.meta.dirname` (the consumer's own directory) so type-checked rules
   * type-check against the consumer's tsconfig, not this package's.
   */
  tsconfigRootDir: string;
};

/**
 * The framework-agnostic core (everything except the trailing prettier reset).
 * `base()` appends prettier to this; `next()` inserts its React layer + overrides
 * before appending prettier, so formatting rules always get disabled last.
 */
export const coreTsConfig = (
  opts: BaseOptions,
): TSESLint.FlatConfig.ConfigArray =>
  tseslint.config(
    {
      ignores: [
        "node_modules/**",
        ".next/**",
        "next-env.d.ts",
        "dist/**",
        "eslint.config.mjs",
        "eslint.config.mts",
        "*.config.ts",
        "*.config.mjs",
        "*.config.mts",
        "postcss.config.mjs",
      ],
    },

    js.configs.recommended,
    ...tseslint.configs.recommendedTypeChecked,

    // The main TypeScript rule set.
    {
      files: ["**/*.{ts,tsx}"],
      languageOptions: {
        parserOptions: {
          projectService: true,
          tsconfigRootDir: opts.tsconfigRootDir,
        },
      },
      plugins: {
        import: importPlugin,
        "no-relative-import-paths": noRelativeImportPaths,
        "check-file": checkFilePlugin,
        "eslint-comments": eslintComments,
        custom: customRules,
      },
      settings: { "import/resolver": { typescript: true } },
      rules: {
        // Cast / null / any hygiene.
        "@typescript-eslint/no-unnecessary-type-assertion": "error",
        "@typescript-eslint/no-explicit-any": "error",
        "@typescript-eslint/no-non-null-assertion": "error",
        // No `x as T` assertions, narrow with a guard, validate with a schema, or
        // use `satisfies`. (Const assertions `as const` are still allowed.)
        "@typescript-eslint/no-unsafe-type-assertion": "error",
        "@typescript-eslint/no-unnecessary-condition": "error",

        // Type style.
        "@typescript-eslint/consistent-type-imports": [
          "error",
          { prefer: "type-imports", fixStyle: "inline-type-imports" },
        ],
        "@typescript-eslint/consistent-type-definitions": ["error", "type"],
        "@typescript-eslint/no-unused-vars": [
          "error",
          {
            argsIgnorePattern: "^_",
            varsIgnorePattern: "^_",
            destructuredArrayIgnorePattern: "^_",
            ignoreRestSiblings: true,
          },
        ],

        // Async safety.
        "@typescript-eslint/no-floating-promises": "error",
        "@typescript-eslint/no-misused-promises": [
          "error",
          { checksVoidReturn: { attributes: false } },
        ],

        // Imports.
        "import/order": [
          "error",
          {
            groups: ["builtin", "external", "internal", "parent", "sibling"],
            "newlines-between": "always",
            alphabetize: { order: "asc", caseInsensitive: true },
          },
        ],
        "import/no-default-export": "error",
        "no-relative-import-paths/no-relative-import-paths": [
          "error",
          { allowSameFolder: false, rootDir: ".", prefix: "@" },
        ],

        // Style.
        "func-style": ["error", "expression", { allowArrowFunctions: true }],
        "prefer-arrow-callback": "error",
        "no-restricted-syntax": [
          "error",
          {
            // Ban every `as T` cast (except `as const`). A cast dodges the type
            // checker; narrow with a type guard, validate with a schema, or use
            // `satisfies`. A genuinely necessary boundary cast takes a per-line
            // eslint-disable WITH a reason.
            selector:
              "TSAsExpression:not([typeAnnotation.typeName.name='const'])",
            message:
              "Avoid `as T`. Narrow with a type guard, validate with a schema, or use `satisfies`. Annotate a necessary boundary cast with an eslint-disable + reason.",
          },
          {
            selector:
              "MemberExpression[object.name='process'][property.name='env']",
            message:
              "Use the typed `env` from '@/lib/env' instead of process.env. (lib/env.ts, scripts, and standalone entrypoints are exempt.)",
          },
        ],

        // Custom rules.
        "custom/no-console-use-logger": "error",
        "no-console": "off",
        "custom/no-index-files": "error",
        "custom/no-empty-string-fallback": "error",
        "custom/no-vibe-coded-naming": "error",
        "custom/no-emdash-in-text": "error",
        // Shipped but opt-in; a repo turns it on explicitly.
        "custom/component-props-type": "off",

        // Comments.
        "eslint-comments/require-description": "error",

        // File naming.
        "check-file/filename-naming-convention": [
          "error",
          { "**/*.{ts,tsx}": "KEBAB_CASE" },
          { ignoreMiddleExtensions: true },
        ],
        "check-file/folder-naming-convention": [
          "error",
          { "{app,components,lib,db,hooks,config,src}/**/!(\\(*\\))": "KEBAB_CASE" },
        ],
      },
    },

    // env.ts is the ONE place process.env is read.
    {
      files: ["lib/env.ts"],
      rules: { "no-restricted-syntax": "off" },
    },

    // logger.ts is where console actually lives.
    {
      files: ["lib/logger.ts"],
      rules: { "custom/no-console-use-logger": "off" },
    },
  );

/**
 * Framework-agnostic TypeScript preset. Prettier owns formatting; this owns what
 * `tsc` can't catch on its own: cast/null hygiene (no `any`, no bare `!`, no
 * `as T` except `as const`), typed `env` over `process.env`, the logger over
 * `console`, kebab-case files, absolute imports, no barrels, `type` over
 * `interface`, organised imports, and a reason on every eslint-disable.
 *
 * `next()` layers React/hooks/a11y/Next on top of this.
 */
export const base = (opts: BaseOptions): TSESLint.FlatConfig.ConfigArray => [
  ...coreTsConfig(opts),
  // Prettier last, turn off all formatting rules.
  prettierConfig,
];
