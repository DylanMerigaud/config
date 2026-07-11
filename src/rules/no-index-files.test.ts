import { describe } from "vitest";

import { noIndexFiles } from "./no-index-files.js";
import { createRuleTester } from "./test-utils.js";

describe("no-index-files ESLint rule", () => {
  const ruleTester = createRuleTester();

  ruleTester.run("no-index-files", noIndexFiles, {
      valid: [
        {
          code: "export const foo = 'bar';",
          filename: "/project/src/components/button.ts",
          name: "allows non-index files",
        },
        {
          code: "export const utils = {};",
          filename: "/project/src/utils.ts",
          name: "allows regular module files",
        },
        {
          code: "export const customRules = { rules: {} };",
          filename: "/project/config/eslint-rules/index.ts",
          options: [{ allow: ["config/eslint-rules/index.ts"] }],
          name: "allows an index file listed in the allow option",
        },
        {
          code: "export const mastra = {};",
          filename: "/anywhere/on/disk/src/mastra/index.ts",
          options: [{ allow: ["src/mastra/index.ts"] }],
          name: "allow matches by path suffix regardless of the absolute prefix",
        },
      ],
      invalid: [
        {
          code: "export const foo = 'bar';",
          filename: "/project/src/components/index.ts",
          errors: [{ messageId: "avoidIndexFile" }],
          name: "disallows a new index.ts",
        },
        {
          code: "export * from './types';",
          filename: "/project/src/utils/index.tsx",
          errors: [{ messageId: "avoidIndexFile" }],
          name: "disallows index.tsx files",
        },
        {
          code: "module.exports = {};",
          filename: "/project/src/modules/index.js",
          errors: [{ messageId: "avoidIndexFile" }],
          name: "disallows index.js files",
        },
        {
          code: "export const Component = () => null;",
          filename: "/project/components/ui/index.jsx",
          errors: [{ messageId: "avoidIndexFile" }],
          name: "disallows index.jsx files",
        },
        {
          code: "export const api = {};",
          filename: "/project/lib/new-module/index.ts",
          options: [{ allow: ["config/eslint-rules/index.ts"] }],
          errors: [{ messageId: "avoidIndexFile" }],
          name: "still flags an index file not in the allow list",
        },
      ],
  });
});
