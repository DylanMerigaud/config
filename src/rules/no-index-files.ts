import * as path from "node:path";

import { ESLintUtils } from "@typescript-eslint/utils";

const createRule = ESLintUtils.RuleCreator((name) => `${name}`);

type Options = [{ allow?: string[] }];

/**
 * Disallow `index.ts(x)` / `index.js(x)` barrel files. Export directly from the
 * module file instead, barrels obscure where things live and create import cycles.
 *
 * A repo that genuinely needs an index file (a framework-required entry point, a
 * generated client) whitelists it via the `allow` option, a list of path suffixes
 * matched against the (forward-slashed) filename, e.g.
 * `["src/mastra/index.ts", "config/eslint-rules/index.ts"]`. Build/vendor dirs
 * (`node_modules`, `.next`, generated output) should live in eslint `ignores`
 * rather than here, so this rule never sees them.
 */
export const noIndexFiles = createRule<Options, "avoidIndexFile">({
  name: "no-index-files",
  defaultOptions: [{ allow: [] }],
  meta: {
    type: "problem",
    docs: { description: "Disallow index/barrel files" },
    schema: [
      {
        type: "object",
        properties: {
          allow: {
            type: "array",
            items: { type: "string" },
            description:
              "Path suffixes (forward-slashed) that are allowed to be index files.",
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      avoidIndexFile:
        "Avoid index/barrel files. Export directly from the module file instead.",
    },
  },
  create: (context, [options]) => {
    const basename = path.basename(context.filename);
    if (!/^index\.(ts|tsx|js|jsx)$/.test(basename)) return {};

    const normalized = context.filename.split(path.sep).join("/");
    const allow = options.allow ?? [];
    if (allow.some((suffix) => normalized.endsWith(suffix))) return {};

    return {
      Program(node) {
        context.report({ node, messageId: "avoidIndexFile" });
      },
    };
  },
});
