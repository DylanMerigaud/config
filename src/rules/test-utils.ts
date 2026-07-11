/**
 * Test utilities for the custom ESLint rules.
 *
 * Provides a pre-configured RuleTester (TypeScript + JSX) for the rule tests. The
 * RuleTester calls `describe`/`it`/`afterAll` from the global scope, so the vitest
 * config runs with `globals: true`.
 */

import { RuleTester } from "@typescript-eslint/rule-tester";

/**
 * Creates a pre-configured RuleTester instance with TypeScript and JSX support.
 *
 * @example
 * ```typescript
 * import { createRuleTester } from "./test-utils.js";
 *
 * const ruleTester = createRuleTester();
 * ruleTester.run("my-rule", myRule, { valid: [...], invalid: [...] });
 * ```
 */
export const createRuleTester = () => {
  return new RuleTester({
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  });
};

/** Default instance for convenience. */
export const ruleTester = createRuleTester();
