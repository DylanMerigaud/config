import { fileURLToPath } from "node:url";

import { type Config } from "prettier";

/**
 * Shared Prettier config. Consumers point at it from package.json:
 *   `"prettier": "@dylanmerigaud/config/prettier"`
 *
 * The Tailwind plugin (which sorts class names) is resolved to an absolute path
 * from THIS package, so a consumer gets it via the transitive dependency without
 * installing `prettier-plugin-tailwindcss` themselves.
 */
const config: Config = {
  semi: true,
  singleQuote: false,
  tabWidth: 2,
  trailingComma: "es5",
  printWidth: 100,
  plugins: [fileURLToPath(import.meta.resolve("prettier-plugin-tailwindcss"))],
};

export default config;
