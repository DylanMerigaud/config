import { type TSESLint } from "@typescript-eslint/utils";

/**
 * Severity policy: a rule is either an error or off, the warn tier does not
 * exist in these presets. Warnings scroll by and get ignored (evidence: the
 * approvals-ui retrofit passed its gate with 4 unfixed React issues purely
 * because @eslint-react ships them as warnings), so every third-party
 * recommended config is passed through these helpers at its spread site.
 * Promotion is programmatic, not a hand-maintained list, so it stays correct
 * across plugin upgrades. Genuinely-legit exceptions become per-line
 * eslint-disables with a written reason.
 */

const promoteLevel = (
  level: TSESLint.SharedConfig.RuleLevel,
): TSESLint.SharedConfig.RuleLevel => {
  if (level === "warn") return "error";
  if (level === 1) return 2;
  return level;
};

const promoteEntry = (
  entry: TSESLint.SharedConfig.RuleEntry,
): TSESLint.SharedConfig.RuleEntry => {
  if (Array.isArray(entry)) {
    const [level, ...options] = entry;
    return [promoteLevel(level), ...options];
  }
  return promoteLevel(entry);
};

/**
 * Return a copy of a rules record with every warn severity promoted to error,
 * in all four encodings: `"warn"` -> `"error"`, `1` -> `2`, `["warn", ...opts]`
 * -> `["error", ...opts]`, `[1, ...opts]` -> `[2, ...opts]` (options are
 * preserved). `"off"`/`0` and `"error"`/`2` entries pass through untouched.
 * Accepts `undefined` (several plugins type their config's `.rules` as
 * optional) and returns an empty record for it, so spread sites stay clean.
 */
export const promoteWarnsInRules = (
  rules: TSESLint.FlatConfig.Rules | undefined,
): TSESLint.FlatConfig.Rules => {
  const promoted: TSESLint.FlatConfig.Rules = {};
  for (const [name, entry] of Object.entries(rules ?? {})) {
    promoted[name] = entry === undefined ? entry : promoteEntry(entry);
  }
  return promoted;
};

/**
 * Variant of {@link promoteWarnsInRules} for a whole flat-config object:
 * returns the config with its `rules` promoted and every other key untouched.
 * For a config ARRAY (e.g. a plugin's `flat/recommended`), map over it:
 * `configs.map(promoteWarns)`.
 */
export const promoteWarns = (
  config: TSESLint.FlatConfig.Config,
): TSESLint.FlatConfig.Config =>
  config.rules === undefined
    ? config
    : { ...config, rules: promoteWarnsInRules(config.rules) };
