import { ESLintUtils, TSESTree } from "@typescript-eslint/utils";

const createRule = ESLintUtils.RuleCreator((name) => `${name}`);

/**
 * ESLint custom rule: no-empty-string-fallback
 *
 * Prevents `|| ""` and `?? ""` fallbacks and suggests using `invariant()` instead.
 * This rule promotes better error handling by forcing developers to be explicit
 * about null/undefined checks rather than defaulting to empty strings. The
 * `useState(expr ?? "")` pattern is allowed (a controlled input's initial value
 * legitimately defaults to the empty string).
 */
export const noEmptyStringFallback = createRule({
  name: "no-empty-string-fallback",
  defaultOptions: [],
  meta: {
    type: "problem",
    docs: {
      description:
        'Prevent || "" and ?? "" fallbacks, suggest using invariant() instead',
    },
    schema: [],
    messages: {
      noEmptyStringFallback:
        "Avoid using '{{ operator }}' with empty string fallback. Use invariant() from '@/lib/utils/invariant' for explicit error handling instead.",
    },
  },

  create: (context) => {
    // Check if a node represents an empty string literal.
    const isEmptyString = (node: TSESTree.Node): boolean => {
      return node.type === TSESTree.AST_NODE_TYPES.Literal && node.value === "";
    };

    // Check if the logical expression is inside a useState call: useState(expr ?? "").
    const isInUseStateCall = (node: TSESTree.LogicalExpression): boolean => {
      const parent = node.parent;

      if (parent.type !== TSESTree.AST_NODE_TYPES.CallExpression) {
        return false;
      }

      if (parent.arguments[0] !== node) {
        return false;
      }

      const callee = parent.callee;
      return (
        callee.type === TSESTree.AST_NODE_TYPES.Identifier &&
        callee.name === "useState"
      );
    };

    return {
      // Handle logical expressions: expr || "" and expr ?? "".
      LogicalExpression(node) {
        if (
          (node.operator === "||" || node.operator === "??") &&
          isEmptyString(node.right)
        ) {
          if (isInUseStateCall(node)) {
            return;
          }

          context.report({
            node,
            messageId: "noEmptyStringFallback",
            data: {
              operator: node.operator,
            },
          });
        }
      },
    };
  },
});
