import eslintComments from "@eslint-community/eslint-plugin-eslint-comments";
import js from "@eslint/js";
import gitignore from "eslint-config-flat-gitignore";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import prettierConfig from "eslint-config-prettier";
import { importX, createNodeResolver } from "eslint-plugin-import-x";
import perfectionist from "eslint-plugin-perfectionist";
import unicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";
import { type TSESLint } from "@typescript-eslint/utils";

import { customRules } from "../rules/index.js";
import { promoteWarns } from "./promote-warns.js";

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
    // Ignore everything in the consumer's .gitignore (strict:false so a repo
    // without one doesn't crash config load), plus a few always-ignore paths.
    gitignore({ strict: false }),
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

    // Every third-party config is passed through promoteWarns at its spread
    // site: the warn tier is abolished, an enabled rule is an error (see
    // promote-warns.ts for the policy).
    promoteWarns(js.configs.recommended),
    ...tseslint.configs.recommendedTypeChecked.map(promoteWarns),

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
        "import-x": importX,
        "eslint-comments": eslintComments,
        custom: customRules,
      },
      settings: {
        "import-x/resolver-next": [
          createTypeScriptImportResolver(),
          createNodeResolver(),
        ],
      },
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

        // Imports. Ordering/sorting is owned by perfectionist below (a strict
        // superset of import-x/order that also sorts named members). import-x
        // keeps the correctness rule: no default export.
        "import-x/no-default-export": "error",
        // Ban reaching up with `../` relative imports; use the `@` path alias.
        // (Same-folder `./sibling` imports stay allowed.) A plain `regex` on the
        // literal specifier, NOT import-x/no-relative-parent-imports: that rule
        // resolves the specifier first, so it (wrongly) flags every `@/…` alias
        // import that lands in a sibling directory: the exact pattern this config
        // tells you to use. Matching `^\.\./` on the raw string bans only real
        // upward `../` hops and leaves `@/…` and `./…` alone.
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                regex: "^\\.\\./",
                message:
                  "Reaching up with `../` is banned. Use the `@` path alias (e.g. `@/lib/foo`); same-folder `./sibling` imports are fine.",
              },
            ],
          },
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
      },
    },

    // unicorn: a large, opinionated correctness/consistency layer (prefer-node-
    // protocol, better-regex, no-useless-*, explicit-length-check, throw-new-error,
    // ...). Recommended, minus the rules that fight React/Next idioms.
    {
      ...promoteWarns(unicorn.configs.recommended),
      files: ["**/*.{ts,tsx}"],
    },
    {
      files: ["**/*.{ts,tsx}"],
      rules: {
        // React returns `null` from render constantly.
        "unicorn/no-null": "off",
        // Enforce kebab-case filenames repo-wide. It is the one casing that stays
        // consistent across components, lib, and Next's required lowercase route
        // files (page.tsx, route.ts, ...) with no split convention. Paths with a
        // Next dynamic segment ([id], [postId], [...slug], [[...slug]]) are
        // exempted: Next owns that bracket syntax and params are conventionally
        // camelCase to match their usage in code.
        "unicorn/filename-case": [
          "error",
          { case: "kebabCase", ignore: [/\[.*\]/u] },
        ],
        // `props`/`params`/`ref`/`i` etc. are the ecosystem's names, not
        // abbreviations to be expanded. (Two separate unicorn rules nag about this.)
        "unicorn/prevent-abbreviations": "off",
        "unicorn/name-replacements": "off",
        // Next server/client entrypoints can't always use top-level await.
        "unicorn/prefer-top-level-await": "off",
        // Fights Next's mix of default (page/layout) and named import conventions.
        "unicorn/import-style": "off",
        // `window`/`document`/`globalThis` usage in client code is normal.
        "unicorn/prefer-global-this": "off",
        // `Array.prototype.reduce` is legitimate; the blanket ban is over-strict.
        "unicorn/no-array-reduce": "off",
      },
    },

    // perfectionist: sorted imports (a superset of import-x/order, sorting named
    // members too), plus sorted named exports, object types, and JSX props.
    {
      files: ["**/*.{ts,tsx}"],
      plugins: { perfectionist },
      rules: {
        "perfectionist/sort-imports": [
          "error",
          {
            // Use perfectionist's default group order (type, builtin/external,
            // internal, parent/sibling/index, object, unknown), with one blank
            // line between groups. Not hardcoding group names avoids coupling to a
            // specific perfectionist version's group taxonomy.
            newlinesBetween: 1,
            order: "asc",
            type: "natural",
          },
        ],
        "perfectionist/sort-named-imports": ["error", { type: "natural" }],
        "perfectionist/sort-named-exports": ["error", { type: "natural" }],
        // NOT sort-jsx-props: forcing alphabetical prop order fights how JSX is
        // actually written (key/ref first, handlers grouped) with no payoff.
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
 * `console`, no upward relative imports, no barrels, `type` over `interface`,
 * a reason on every eslint-disable, the unicorn correctness layer, and
 * perfectionist-sorted imports/exports/props.
 *
 * `next()` layers React (@eslint-react), a11y, and Next on top of this.
 */
export const base = (opts: BaseOptions): TSESLint.FlatConfig.ConfigArray => [
  ...coreTsConfig(opts),
  // Prettier last, turn off all formatting rules. (promoteWarns is a no-op on
  // an all-off config today; wrapped anyway so the "every third-party spread
  // is promoted" invariant holds with zero exceptions.)
  promoteWarns(prettierConfig),
];
