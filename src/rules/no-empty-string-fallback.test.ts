import { describe } from "vitest";

import { noEmptyStringFallback } from "./no-empty-string-fallback.js";
import { ruleTester } from "./test-utils.js";

describe("no-empty-string-fallback ESLint rule", () => {
  ruleTester.run("no-empty-string-fallback", noEmptyStringFallback, {
      valid: [
        {
          code: 'const name = user.name || "default";',
          name: "Logical OR with non-empty string is allowed",
        },
        {
          code: 'const name = user.name ?? "default";',
          name: "Nullish coalescing with non-empty string is allowed",
        },
        {
          code: 'const name = invariant(user.name, "Name is required");',
          name: "Using invariant is the preferred pattern",
        },
        {
          code: "const isActive = user.active || false;",
          name: "Logical OR with boolean is allowed",
        },
        {
          code: "const items = user.items || [];",
          name: "Logical OR with array is allowed",
        },
        {
          code: 'const emptyStr = "";',
          name: "Empty string literals by themselves are allowed",
        },
        {
          code: 'const [value, setValue] = useState(data.value ?? "");',
          name: "useState with nullish coalescing empty string is allowed",
        },
        {
          code: 'const [name, setName] = useState(user.name || "");',
          name: "useState with logical OR empty string is allowed",
        },
      ],

      invalid: [
        {
          code: 'const name = user.name || "";',
          errors: [{ messageId: "noEmptyStringFallback", data: { operator: "||" } }],
          name: "Logical OR with empty string should be flagged",
        },
        {
          code: 'const email = user.email ?? "";',
          errors: [{ messageId: "noEmptyStringFallback", data: { operator: "??" } }],
          name: "Nullish coalescing with empty string should be flagged",
        },
        {
          code: 'const firstName = user.firstName || ""; const lastName = user.lastName || "";',
          errors: [
            { messageId: "noEmptyStringFallback", data: { operator: "||" } },
            { messageId: "noEmptyStringFallback", data: { operator: "||" } },
          ],
          name: "Multiple empty string fallbacks should all be flagged",
        },
        {
          code: 'const value = obj.prop?.nested?.value || "";',
          errors: [{ messageId: "noEmptyStringFallback", data: { operator: "||" } }],
          name: "Optional chaining with empty string fallback should be flagged",
        },
        {
          code: 'const result = getValue() ?? "";',
          errors: [{ messageId: "noEmptyStringFallback", data: { operator: "??" } }],
          name: "Function call with nullish coalescing empty string should be flagged",
        },
      ],
  });
});
