import { describe } from "vitest";

import { preferUseEventCallback } from "./prefer-use-event-callback.js";
import { ruleTester } from "./test-utils.js";

describe("prefer-use-event-callback ESLint rule", () => {
  ruleTester.run("prefer-use-event-callback", preferUseEventCallback, {
      valid: [
        {
          code: `
            import { useEventCallback } from "@/hooks/use-event-callback";
            const handleClick = useEventCallback(() => {});
          `,
          name: "Using useEventCallback is allowed",
        },
        {
          code: `
            import { useMemo } from "react";
            const expensiveValue = useMemo(() => computeExpensiveValue(), [dependency]);
          `,
          name: "Using useMemo is allowed (different hook)",
        },
        {
          code: `
            import { useEffect } from "react";
            useEffect(() => { doSomething(); }, []);
          `,
          name: "Using useEffect is allowed (different hook)",
        },
        {
          code: `
            const useCallback = (fn) => fn;
            const callback = useCallback(() => {});
          `,
          name: "Custom useCallback function is allowed (not imported from React)",
        },
        {
          code: `
            const obj = { useCallback: () => {} };
            obj.useCallback();
          `,
          name: "Object method named useCallback is allowed",
        },
        {
          // A local useCallback NOT imported from react is fine.
          code: `
            const useCallback = (fn) => fn;
            const x = useCallback(() => {});
          `,
          name: "Local useCallback not imported from react is allowed",
        },
      ],

      invalid: [
        {
          code: `
            import { useCallback } from "react";
            const handleClick = useCallback(() => {}, []);
          `,
          errors: [{ messageId: "preferUseEventCallback" }],
          name: "useCallback should be flagged",
        },
        {
          code: `
            import { useCallback } from "react";
            const callback1 = useCallback(() => {}, []);
            const callback2 = useCallback(() => {}, []);
            const callback3 = useCallback(() => {}, []);
          `,
          errors: [
            { messageId: "preferUseEventCallback" },
            { messageId: "preferUseEventCallback" },
            { messageId: "preferUseEventCallback" },
          ],
          name: "Multiple useCallback calls should all be flagged",
        },
        {
          code: `
            import React from "react";
            const handleClick = React.useCallback(() => {}, []);
          `,
          errors: [{ messageId: "preferUseEventCallback" }],
          name: "React.useCallback member call should be flagged",
        },
        {
          code: `
            import { useCallback as useStableCallback } from "react";
            const handleClick = useStableCallback(() => {}, []);
          `,
          errors: [{ messageId: "preferUseEventCallback", data: { hook: "useStableCallback" } }],
          name: "Aliased useCallback import is now flagged (tracks the local binding)",
        },
      ],
  });
});
