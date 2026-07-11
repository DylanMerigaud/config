import vitestPlugin from "@vitest/eslint-plugin";
import tseslint from "typescript-eslint";
import { type TSESLint } from "@typescript-eslint/utils";

/**
 * Opt-in Vitest preset. Append it after `next()`/`base()` in a repo that uses
 * Vitest, scoped to test files, so the vitest plugin's recommended rules (no
 * disabled/focused tests, valid `expect`, etc.) apply only there.
 *
 *   `export default [...next({ tsconfigRootDir: import.meta.dirname }), ...vitest()]`
 */
export const vitest = (): TSESLint.FlatConfig.ConfigArray =>
  tseslint.config({
    files: ["**/*.{test,spec}.{ts,tsx}", "**/*.test-utils.{ts,tsx}"],
    plugins: { vitest: vitestPlugin },
    rules: {
      ...vitestPlugin.configs.recommended.rules,
    },
    settings: { vitest: { typecheck: true } },
  });
