import nextPlugin from "@next/eslint-plugin-next";
import tanstackQuery from "@tanstack/eslint-plugin-query";
import prettierConfig from "eslint-config-prettier";
import jsxA11yPlugin from "eslint-plugin-jsx-a11y";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";
import { type TSESLint } from "@typescript-eslint/utils";

import { coreTsConfig, type BaseOptions } from "./base.js";

/**
 * eslint-plugin-react-hooks v6 exposes `configs` at runtime, but its shipped type
 * declarations omit it. Read it through a structurally-typed view (an optional
 * `configs`), which the incomplete plugin type still satisfies, so no cast is
 * needed. Returns the flat-config array, or [] if the shape ever changes.
 */
const flatRecommended = (plugin: {
  configs?: { recommended?: TSESLint.FlatConfig.ConfigArray };
}): TSESLint.FlatConfig.ConfigArray => plugin.configs?.recommended ?? [];

/**
 * Next.js preset: the framework-agnostic `base` core plus React/hooks/a11y/Next,
 * TanStack Query, the React-specific custom rule, and the generic Next override
 * blocks (default-export exceptions for route files, relaxations for scripts and
 * seeds, and a lighter rule set in tests). Prettier is applied last.
 *
 * Consumer config is ~3 lines:
 *   `export default next({ tsconfigRootDir: import.meta.dirname })`
 */
export const next = (opts: BaseOptions): TSESLint.FlatConfig.ConfigArray =>
  tseslint.config(
    ...coreTsConfig(opts),

    // react-hooks (v6) ships its recommended set as a flat-config array that
    // declares its own plugin, so spread it as its own entry. (Reaching for
    // `.configs.recommended.rules` returns undefined in v6, a silent no-op.)
    ...flatRecommended(reactHooksPlugin),

    // React / a11y / Next.
    {
      files: ["**/*.{ts,tsx}"],
      plugins: {
        react: reactPlugin,
        "jsx-a11y": jsxA11yPlugin,
        "@next/next": nextPlugin,
      },
      settings: { react: { version: "detect" } },
      rules: {
        ...reactPlugin.configs.recommended.rules,
        ...jsxA11yPlugin.configs.recommended.rules,
        ...nextPlugin.configs.recommended.rules,
        ...nextPlugin.configs["core-web-vitals"].rules,
        // The new JSX transform, no `import React` needed.
        "react/react-in-jsx-scope": "off",
        "react/prop-types": "off",
        // Effects are the top source of subtle bugs: a missing dep silently stales
        // a closure, an extra dep re-fires. react-hooks recommended ships this as a
        // warning, which most gates ignore; make it a hard error.
        "react-hooks/exhaustive-deps": "error",
        // Prefer the stable-identity event callback over useCallback.
        "custom/prefer-use-event-callback": "error",
      },
    },

    // TanStack Query lint rules (bad query keys, missing deps in query fns).
    ...tanstackQuery.configs["flat/recommended"],

    // Next route files must default-export; config files too.
    {
      files: [
        "app/**/{page,layout,not-found,error,loading,opengraph-image,route}.{ts,tsx}",
        "middleware.ts",
        "proxy.ts",
        "*.config.{ts,mts,cts,js,mjs,cjs}",
      ],
      rules: { "import/no-default-export": "off" },
    },

    // Standalone tsx entrypoints (scripts, the DB seed) read process.env directly
    // and print to the terminal, that is their job.
    {
      files: ["scripts/**/*.{ts,tsx}", "db/seed.ts"],
      rules: {
        "no-restricted-syntax": "off",
        "no-console": "off",
        "custom/no-console-use-logger": "off",
      },
    },

    // Tests: `!`, `any`, and `as` casts on just-built fixtures are provably safe,
    // relax the ceremony rules (the logic ones stay meaningful in prod code).
    {
      files: ["**/*.test.{ts,tsx}"],
      rules: {
        "@typescript-eslint/no-explicit-any": "off",
        "@typescript-eslint/no-non-null-assertion": "off",
        "@typescript-eslint/no-unnecessary-condition": "off",
        "@typescript-eslint/no-floating-promises": "off",
        "@typescript-eslint/require-await": "off",
        "no-restricted-syntax": "off",
        "@typescript-eslint/no-unsafe-type-assertion": "off",
      },
    },

    // Prettier last, turn off all formatting rules.
    prettierConfig,
  );
