import { type TSESLint } from "@typescript-eslint/utils";
import { describe, expect, it } from "vitest";

import { base } from "./base.js";
import { next } from "./next.js";
import { promoteWarns, promoteWarnsInRules } from "./promote-warns.js";
import { vitest as vitestPreset } from "./vitest.js";

describe("promoteWarnsInRules", () => {
  it('promotes "warn" to "error"', () => {
    expect(promoteWarnsInRules({ a: "warn" })).toEqual({ a: "error" });
  });

  it("promotes numeric 1 to 2", () => {
    expect(promoteWarnsInRules({ a: 1 })).toEqual({ a: 2 });
  });

  it('promotes ["warn", ...opts] to ["error", ...opts], preserving options', () => {
    expect(promoteWarnsInRules({ a: ["warn", { max: 3 }, "always"] })).toEqual({
      a: ["error", { max: 3 }, "always"],
    });
  });

  it("promotes [1, ...opts] to [2, ...opts], preserving options", () => {
    expect(promoteWarnsInRules({ a: [1, { max: 3 }] })).toEqual({
      a: [2, { max: 3 }],
    });
  });

  it('leaves "off"/0 and "error"/2 untouched, in scalar and array form', () => {
    const rules: TSESLint.FlatConfig.Rules = {
      a: "off",
      b: 0,
      c: "error",
      d: 2,
      e: ["off", { opt: true }],
      f: [0],
      g: ["error", "always"],
      h: [2, { opt: false }],
    };
    expect(promoteWarnsInRules(rules)).toEqual(rules);
  });

  it("returns an empty record for undefined (plugins with optional .rules)", () => {
    expect(promoteWarnsInRules(undefined)).toEqual({});
  });
});

describe("promoteWarns", () => {
  it("promotes the rules of a whole flat-config object, keeping other keys", () => {
    const config: TSESLint.FlatConfig.Config = {
      name: "fixture",
      files: ["**/*.ts"],
      rules: { a: "warn", b: ["warn", { opt: 1 }], c: "error", d: "off" },
    };
    expect(promoteWarns(config)).toEqual({
      name: "fixture",
      files: ["**/*.ts"],
      rules: { a: "error", b: ["error", { opt: 1 }], c: "error", d: "off" },
    });
  });

  it("returns a config without rules unchanged", () => {
    const config: TSESLint.FlatConfig.Config = { ignores: ["dist/**"] };
    expect(promoteWarns(config)).toBe(config);
  });
});

/**
 * Collect every warn-severity rule entry across a composed preset, in any
 * encoding ("warn", 1, ["warn", ...], [1, ...]), tagged with its config index
 * so a failure names the offending config object.
 */
const collectWarnEntries = (
  configs: TSESLint.FlatConfig.ConfigArray,
): string[] => {
  const offenders: string[] = [];
  configs.forEach((config, index) => {
    for (const [rule, entry] of Object.entries(config.rules ?? {})) {
      const level = Array.isArray(entry) ? entry[0] : entry;
      if (level === "warn" || level === 1) {
        offenders.push(`config[${String(index)}] ${rule}`);
      }
    }
  });
  return offenders;
};

describe("zero-warn policy: an enabled rule is an error", () => {
  const tsconfigRootDir = import.meta.dirname;

  it("the next preset composes with zero warn severities", () => {
    expect(collectWarnEntries(next({ tsconfigRootDir }))).toEqual([]);
  });

  it("the base preset composes with zero warn severities", () => {
    expect(collectWarnEntries(base({ tsconfigRootDir }))).toEqual([]);
  });

  it("the vitest preset composes with zero warn severities", () => {
    expect(collectWarnEntries(vitestPreset())).toEqual([]);
  });

  it("@eslint-react/exhaustive-deps stays a hard error (promotion replaces the old hand-promotion)", () => {
    // Effective severity = last config that sets the rule wins.
    let effective: TSESLint.SharedConfig.RuleEntry | undefined;
    for (const config of next({ tsconfigRootDir })) {
      const entry = config.rules?.["@eslint-react/exhaustive-deps"];
      if (entry !== undefined) effective = entry;
    }
    expect(effective).toBe("error");
  });
});
