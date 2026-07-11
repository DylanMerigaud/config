// eslint-plugin-eslint-comments ships no type declarations and has no
// @types/... package on npm. Declare it so the strict tsc build accepts the
// import; the plugin object is only passed straight into a flat config.
declare module "eslint-plugin-eslint-comments";
