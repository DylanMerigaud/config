import { defineConfig } from "vitest/config";

/**
 * `globals: true` puts `describe`/`it`/`afterAll` on the global scope, which the
 * `@typescript-eslint/rule-tester` RuleTester calls internally. `environment: node`
 * because these are pure AST-level rule tests, no DOM needed.
 */
export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
