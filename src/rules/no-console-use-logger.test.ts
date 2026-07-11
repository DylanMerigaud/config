import { describe } from "vitest";

import { noConsoleUseLogger } from "./no-console-use-logger.js";
import { ruleTester } from "./test-utils.js";

describe("no-console-use-logger ESLint rule", () => {
  ruleTester.run("no-console-use-logger", noConsoleUseLogger, {
      valid: [
        {
          code: `
            import { log } from "@/lib/logger";
            log.info("User logged in", { userId: 123 });
          `,
          name: "Using logger.info is allowed",
        },
        {
          code: `
            import { log } from "@/lib/logger";
            log.error("API call failed", { endpoint: "/api/users" });
          `,
          name: "Using logger.error is allowed",
        },
        {
          code: `
            // This is a comment about console.log
            const message = "No console here";
          `,
          name: "Console mentioned in comments is not flagged",
        },
        {
          code: `
            const myConsole = { log: () => {} };
            myConsole.log("custom console");
          `,
          name: "Custom console object is not flagged",
        },
      ],

      invalid: [
        {
          code: `console.log("Hello world");`,
          errors: [{ messageId: "noConsole", data: { method: "log" } }],
          name: "console.log should be flagged",
        },
        {
          code: `console.error("An error occurred");`,
          errors: [{ messageId: "noConsole", data: { method: "error" } }],
          name: "console.error should be flagged",
        },
        {
          code: `console.warn("Warning message");`,
          errors: [{ messageId: "noConsole", data: { method: "warn" } }],
          name: "console.warn should be flagged",
        },
        {
          code: `console.info("Information");`,
          errors: [{ messageId: "noConsole", data: { method: "info" } }],
          name: "console.info should be flagged",
        },
        {
          code: `console.debug("Debug info");`,
          errors: [{ messageId: "noConsole", data: { method: "debug" } }],
          name: "console.debug should be flagged",
        },
        {
          code: `
            console.log("First");
            console.error("Second");
            console.warn("Third");
          `,
          errors: [
            { messageId: "noConsole", data: { method: "log" } },
            { messageId: "noConsole", data: { method: "error" } },
            { messageId: "noConsole", data: { method: "warn" } },
          ],
          name: "Multiple console calls should all be flagged",
        },
        {
          code: `
            try {
              doSomething();
            } catch (error) {
              console.error(error);
            }
          `,
          errors: [{ messageId: "noConsole", data: { method: "error" } }],
          name: "console.error in catch block should be flagged",
        },
      ],
  });
});
