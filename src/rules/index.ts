import type { TSESLint } from "@typescript-eslint/utils";

import { componentPropsType } from "./component-props-type.js";
import { noConsoleUseLogger } from "./no-console-use-logger.js";
import { noEmdashInText } from "./no-emdash-in-text.js";
import { noEmptyStringFallback } from "./no-empty-string-fallback.js";
import { noIndexFiles } from "./no-index-files.js";
import { noVibeCodedNaming } from "./no-vibe-coded-naming.js";
import { preferUseEventCallback } from "./prefer-use-event-callback.js";

/**
 * The shared custom ESLint rules, exposed as a flat-config plugin under the
 * `custom` namespace. The namespace is deliberate: existing repos already carry
 * `eslint-disable custom/...` comments, and keeping the name means those stay
 * valid after adopting this package.
 *
 * App-specific rules (enforce-api-routes, route/schema-file guards) are NOT here,
 * they stay local to the repo that needs them, registered under its own
 * `custom-local` plugin.
 */
export const customRules = {
  rules: {
    "no-emdash-in-text": noEmdashInText,
    "no-console-use-logger": noConsoleUseLogger,
    "no-index-files": noIndexFiles,
    "prefer-use-event-callback": preferUseEventCallback,
    "no-empty-string-fallback": noEmptyStringFallback,
    "no-vibe-coded-naming": noVibeCodedNaming,
    "component-props-type": componentPropsType,
  },
} satisfies TSESLint.FlatConfig.Plugin;
