import { describe } from "vitest";

import { noEmdashInText } from "./no-emdash-in-text.js";
import { ruleTester } from "./test-utils.js";

// Build the dash glyphs from char codes so this test file itself stays free of
// literal em/en-dashes (rule #1: zero em-dash anywhere, this file included).
const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

// RuleTester.run() registers its own describe/it internally, so it is called
// directly inside describe (not wrapped in an it(), which vitest 4 rejects).
describe("no-emdash-in-text ESLint rule", () => {
  ruleTester.run("no-emdash-in-text", noEmdashInText, {
      valid: [
        {
          code: `const s = "a plain string with a hyphen-word and no dash";`,
          name: "plain string without a dash is allowed",
        },
        {
          code: `const s = "a semicolon; in a normal string is fine";`,
          name: "semicolon in a normal (non-JSX) string is allowed",
        },
        {
          code: `const s = "3-6 months";`,
          name: "an ASCII hyphen range is allowed",
        },
        {
          // The rule builds its own dash constants from char codes; that call
          // expression contains no literal dash, so it must not self-flag.
          code: `const EM_DASH = String.fromCharCode(0x2014);`,
          name: "char-code construction of the dash is self-exempt",
        },
        {
          code: `const el = <div>Clean copy with a comma, not a dash.</div>;`,
          name: "JSX text without a dash or semicolon is allowed",
        },
        {
          code: `// a normal code comment with a hyphen-word\nconst x = 1;`,
          name: "comment without a dash is allowed",
        },
      ],
      invalid: [
        {
          code: `const s = "before${EM}after";`,
          errors: [{ messageId: "dash" }],
          name: "em-dash in a string literal is flagged",
        },
        {
          code: `const s = "before${EN}after";`,
          errors: [{ messageId: "dash" }],
          name: "en-dash in a string literal is flagged",
        },
        {
          // A real template literal whose static text carries the dash (built via
          // concatenation so this source line has no literal dash of its own).
          code: "const s = `plain text " + EM + " here`;",
          errors: [{ messageId: "dash" }],
          name: "em-dash in a template literal is flagged",
        },
        {
          code: `const el = <div>before${EM}after</div>;`,
          errors: [{ messageId: "dash" }],
          name: "em-dash in JSX text is flagged",
        },
        {
          code: `const el = <div>a semicolon; in jsx</div>;`,
          errors: [{ messageId: "semi" }],
          name: "semicolon in JSX text is flagged",
        },
        {
          code: `// a comment with an em-dash ${EM} in it\nconst x = 1;`,
          errors: [{ messageId: "dash" }],
          name: "em-dash in a comment is flagged",
        },
      ],
  });
});
