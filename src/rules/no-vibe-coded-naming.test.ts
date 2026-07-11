import { describe } from "vitest";

import { noVibeCodedNaming } from "./no-vibe-coded-naming.js";
import { createRuleTester } from "./test-utils.js";

const ruleTester = createRuleTester();

describe("no-vibe-coded-naming", () => {
  ruleTester.run("no-vibe-coded-naming", noVibeCodedNaming, {
    valid: [
      "const errorResponse = {};",
      "let userSchema = {};",
      "const improvedFunction = () => {};",
      "const optimizedQuery = '';",
      "const refactoredCode = '';",
      "function processError() {}",
      "const handleRequest = () => {};",
      "function validateData() {}",
      "class ErrorHandler {}",
      "class DataProcessor {}",
      "type ErrorResponse = {};",
      "interface UserData {}",
      "enum Status {}",
    ],
    invalid: [
      {
        code: "const EnhancedErrorResponse = {};",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "let enhancedData = {};",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "const dataEnhanced = {};",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "function enhancedProcessor() {}",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "const EnhancedHandler = () => {};",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "class EnhancedErrorHandler {}",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "type EnhancedResponse = {};",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "interface EnhancedUserData {}",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "enum EnhancedStatus {}",
        errors: [{ messageId: "noEnhanced" }],
      },
      {
        code: "const ENHANCED_CONST = 'value';",
        errors: [{ messageId: "noEnhanced" }],
      },
    ],
  });
});
