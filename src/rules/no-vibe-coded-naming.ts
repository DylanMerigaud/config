import { ESLintUtils, type TSESTree } from "@typescript-eslint/utils";

const createRule = ESLintUtils.RuleCreator(() => "");

/**
 * Forbid "Enhanced" in identifier names. When you refactor a method, keep the
 * original name and delete the old implementation, don't ship `fooEnhanced`
 * alongside `foo`. "Enhanced" is a classic AI-generated-code tell.
 */
export const noVibeCodedNaming = createRule({
  name: "no-vibe-coded-naming",
  meta: {
    type: "problem",
    docs: {
      description:
        "Forbid using 'Enhanced' in variable, function, type, or class names",
    },
    messages: {
      noEnhanced:
        "Don't use 'Enhanced' in names. Use the same name as the method you refactored and remove the previous implementation.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    const checkName = (name: string, node: TSESTree.Node | TSESTree.Token) => {
      if (name.toLowerCase().includes("enhanced")) {
        context.report({
          node,
          messageId: "noEnhanced",
        });
      }
    };

    return {
      // Variable declarations
      VariableDeclarator(node) {
        if (node.id.type === "Identifier") {
          checkName(node.id.name, node.id);
        }
      },

      // Function declarations
      FunctionDeclaration(node) {
        if (node.id) {
          checkName(node.id.name, node.id);
        }
      },

      // Function expressions
      FunctionExpression(node) {
        if (node.id) {
          checkName(node.id.name, node.id);
        }
      },

      // Arrow functions assigned to variables are handled by VariableDeclarator.

      // Class declarations
      ClassDeclaration(node) {
        if (node.id) {
          checkName(node.id.name, node.id);
        }
      },

      // Type aliases
      TSTypeAliasDeclaration(node) {
        checkName(node.id.name, node.id);
      },

      // Interface declarations
      TSInterfaceDeclaration(node) {
        checkName(node.id.name, node.id);
      },

      // Enum declarations
      TSEnumDeclaration(node) {
        checkName(node.id.name, node.id);
      },

      // Property definitions in objects/classes
      PropertyDefinition(node) {
        if (node.key.type === "Identifier") {
          checkName(node.key.name, node.key);
        }
      },

      // Method definitions
      MethodDefinition(node) {
        if (node.key.type === "Identifier") {
          checkName(node.key.name, node.key);
        }
      },
    };
  },
});
