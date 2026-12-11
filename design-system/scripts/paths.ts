import path from "node:path";

/** Repository root, resolved from this file so the scripts run from any cwd. */
export const root = path.resolve(import.meta.dirname, "../..");

export const paths = {
  cards: path.resolve(root, "design-system/cards"),
  components: path.resolve(root, "src/components"),
  config: path.resolve(root, "design-system/config"),
  guidance: path.resolve(root, "design-system/guidance"),
  index: path.resolve(root, "src/index.ts"),
  kitEntry: path.resolve(root, "design-system/kit/entry.tsx"),
  out: path.resolve(root, "dist/design-system"),
  packageJson: path.resolve(root, "package.json"),
  styles: path.resolve(root, "src/styles/styles.sass"),
  tsconfigApp: path.resolve(root, "tsconfig.app.json"),
} as const;

/** Where a published version of the bundle is served from. */
export const cdnBase = (version: string) =>
  `https://cdn.jsdelivr.net/npm/@nicertravel/ui@${version}/dist/design-system`;
