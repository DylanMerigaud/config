import eslintReact from "@eslint-react/eslint-plugin";
import nextPlugin from "@next/eslint-plugin-next";
import tanstackQuery from "@tanstack/eslint-plugin-query";
import prettierConfig from "eslint-config-prettier";
import jsxA11yPlugin from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";
import { type TSESLint } from "@typescript-eslint/utils";

import { coreTsConfig, type BaseOptions } from "./base.js";
import { promoteWarns, promoteWarnsInRules } from "./promote-warns.js";

/**
 * Next.js preset: the framework-agnostic `base` core plus React (via @eslint-react,
 * which owns hooks + the React Compiler rules too), accessibility (jsx-a11y), Next,
 * TanStack Query, the custom event-callback rule, and the generic Next override
 * blocks (default-export exceptions for route files, relaxations for scripts and
 * seeds, and a lighter rule set in tests). Prettier is applied last.
 *
 * Consumer config is ~3 lines:
 *   `export default next({ tsconfigRootDir: import.meta.dirname })`
 */
export const next = (opts: BaseOptions): TSESLint.FlatConfig.ConfigArray =>
  tseslint.config(
    ...coreTsConfig(opts),

    // @eslint-react: the modern, actively-maintained React ruleset (eslint 10
    // native, 65 type-aware rules incl. the full hooks + React Compiler set:
    // rules-of-hooks, exhaustive-deps, purity, set-state-in-render, ...). Replaces
    // both the legacy eslint-plugin-react and eslint-plugin-react-hooks, which are
    // stuck on eslint 9. Its configs are single flat-config objects, scoped to
    // TS/TSX. recommended-typescript drops rules the type checker already enforces.
    // It ships a large chunk of its rules as warnings (exhaustive-deps included,
    // and effects are the top source of subtle bugs: a missing dep silently stales
    // a closure, an extra dep re-fires); promoteWarns makes them all hard errors.
    {
      ...promoteWarns(eslintReact.configs["recommended-typescript"]),
      files: ["**/*.{ts,tsx}"],
    },

    // Accessibility (jsx-a11y, not covered by @eslint-react) + Next. jsx-a11y's
    // eslint peer still says ^9 but its rules run on eslint 10 (verified); the
    // pnpm peer override in package.json allows the install.
    {
      files: ["**/*.{ts,tsx}"],
      plugins: {
        "jsx-a11y": jsxA11yPlugin,
        "@next/next": nextPlugin,
      },
      rules: {
        ...promoteWarnsInRules(jsxA11yPlugin.configs.recommended.rules),
        ...promoteWarnsInRules(nextPlugin.configs.recommended.rules),
        ...promoteWarnsInRules(nextPlugin.configs["core-web-vitals"].rules),
        // Prefer the stable-identity event callback over useCallback.
        "custom/prefer-use-event-callback": "error",
      },
    },

    // TanStack Query lint rules (bad query keys, missing deps in query fns).
    ...tanstackQuery.configs["flat/recommended"].map(promoteWarns),

    // Next route files must default-export; config files too. The sitemap and
    // robots metadata files are a `.ts`-only convention (no `.tsx` form), so they
    // get their own glob rather than joining the page/layout/route list above.
    {
      files: [
        "app/**/{page,layout,not-found,error,loading,opengraph-image,route}.{ts,tsx}",
        "app/**/{sitemap,robots}.ts",
        "middleware.ts",
        "proxy.ts",
        "*.config.{ts,mts,cts,js,mjs,cjs}",
      ],
      rules: { "import-x/no-default-export": "off" },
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

    // Prettier last, turn off all formatting rules. (promoteWarns is a no-op on
    // an all-off config today; wrapped anyway so the "every third-party spread
    // is promoted" invariant holds with zero exceptions.)
    promoteWarns(prettierConfig),
  );
