import { ESLintUtils, type TSESTree } from "@typescript-eslint/utils";

const createRule = ESLintUtils.RuleCreator((name) => `${name}`);

/**
 * Enforce component props to use `React.ComponentProps` or
 * `React.ComponentPropsWithoutRef`. This keeps a component's props typed against
 * the underlying element so HTML attributes and refs forward correctly. Shipped in
 * the package but OFF in the presets, opt in per repo.
 */
export const componentPropsType = createRule({
  name: "component-props-type",
  defaultOptions: [],
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce component props to use React.ComponentProps or React.ComponentPropsWithoutRef",
    },
    messages: {
      useComponentPropsType:
        "Component props should extend React.ComponentProps<T> or React.ComponentPropsWithoutRef<T> to properly handle HTML attributes and refs.",
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename;

    // Skip Next.js page.tsx and layout.tsx files.
    if (filename.endsWith("page.tsx") || filename.endsWith("layout.tsx")) {
      return {};
    }

    // Check if a node is a React component (starts with capital letter).
    const isComponentName = (name: string): boolean => {
      return /^[A-Z]/.test(name);
    };

    // Check if props type uses ComponentProps or ComponentPropsWithoutRef.
    const hasValidComponentPropsType = (node: TSESTree.Node): boolean => {
      if (node.type === "TSIntersectionType") {
        return node.types.some((type) => hasValidComponentPropsType(type));
      }

      // Handle Omit<React.ComponentPropsWithoutRef<T>, ...> patterns.
      if (
        node.type === "TSTypeReference" &&
        node.typeName.type === "Identifier"
      ) {
        if (node.typeName.name === "Omit" && node.typeArguments) {
          // Check if the first type argument is ComponentPropsWithoutRef.
          const firstArg = node.typeArguments.params[0];
          if (firstArg && hasValidComponentPropsType(firstArg)) {
            return true;
          }
        }
      }

      if (node.type === "TSTypeReference") {
        // Handle React.ComponentProps or React.ComponentPropsWithoutRef.
        if (node.typeName.type === "TSQualifiedName") {
          const qualifiedName = node.typeName;
          if (
            qualifiedName.left.type === "Identifier" &&
            qualifiedName.left.name === "React" &&
            (qualifiedName.right.name === "ComponentProps" ||
              qualifiedName.right.name === "ComponentPropsWithoutRef")
          ) {
            return true;
          }
        }

        // Handle direct ComponentProps or ComponentPropsWithoutRef (React imported).
        if (
          node.typeName.type === "Identifier" &&
          (node.typeName.name === "ComponentProps" ||
            node.typeName.name === "ComponentPropsWithoutRef")
        ) {
          return true;
        }
      }

      // Handle MemberExpression for React.ComponentProps syntax in extends clauses.
      if (node.type === "MemberExpression") {
        if (
          node.object.type === "Identifier" &&
          node.object.name === "React" &&
          node.property.type === "Identifier" &&
          (node.property.name === "ComponentProps" ||
            node.property.name === "ComponentPropsWithoutRef")
        ) {
          return true;
        }
      }

      return false;
    };

    // Check if this is a component props interface/type.
    const isComponentPropsType = (name: string): boolean => {
      return name.endsWith("Props") && isComponentName(name.replace("Props", ""));
    };

    return {
      // Check interface declarations.
      TSInterfaceDeclaration(node: TSESTree.TSInterfaceDeclaration) {
        if (!isComponentPropsType(node.id.name)) {
          return;
        }

        // Check if it extends ComponentProps or ComponentPropsWithoutRef.
        const hasValidExtends = node.extends.some((extendClause) =>
          hasValidComponentPropsType(extendClause.expression),
        );

        if (!hasValidExtends) {
          context.report({
            node,
            messageId: "useComponentPropsType",
          });
        }
      },

      // Check type alias declarations.
      TSTypeAliasDeclaration(node: TSESTree.TSTypeAliasDeclaration) {
        if (!isComponentPropsType(node.id.name)) {
          return;
        }

        // Check if the type annotation uses ComponentProps or ComponentPropsWithoutRef.
        if (!hasValidComponentPropsType(node.typeAnnotation)) {
          context.report({
            node,
            messageId: "useComponentPropsType",
          });
        }
      },

      // Check function parameters that look like component props.
      FunctionDeclaration(node: TSESTree.FunctionDeclaration) {
        if (!node.id || !isComponentName(node.id.name)) {
          return;
        }

        // Check if first parameter looks like props.
        const firstParam = node.params[0];
        if (
          firstParam &&
          firstParam.type === "Identifier" &&
          firstParam.name === "props" &&
          firstParam.typeAnnotation
        ) {
          const typeAnnotation = firstParam.typeAnnotation.typeAnnotation;
          if (!hasValidComponentPropsType(typeAnnotation)) {
            context.report({
              node: firstParam,
              messageId: "useComponentPropsType",
            });
          }
        }
      },

      // Check arrow function components.
      VariableDeclaration(node: TSESTree.VariableDeclaration) {
        node.declarations.forEach((declarator) => {
          if (
            declarator.id.type === "Identifier" &&
            isComponentName(declarator.id.name) &&
            declarator.init &&
            declarator.init.type === "ArrowFunctionExpression"
          ) {
            const firstParam = declarator.init.params[0];
            if (
              firstParam &&
              firstParam.type === "Identifier" &&
              firstParam.name === "props" &&
              firstParam.typeAnnotation
            ) {
              const typeAnnotation = firstParam.typeAnnotation.typeAnnotation;
              if (!hasValidComponentPropsType(typeAnnotation)) {
                context.report({
                  node: firstParam,
                  messageId: "useComponentPropsType",
                });
              }
            }
          }
        });
      },
    };
  },
});
