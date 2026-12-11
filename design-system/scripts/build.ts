/**
 * Builds dist/design-system: the Nicer design system generated from this
 * repository, published inside the npm package and read by Claude.
 *
 *   vpx design-system/scripts/build.ts [--version 1.7.0]
 *
 * Without --version it reads package.json; semantic-release passes the version
 * it is about to publish.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

import { buildAdherence } from "./adherence.ts";
import { buildCards } from "./cards.ts";
import { checkBundle } from "./check.ts";
import { buildCss } from "./css.ts";
import { buildDocs } from "./docs.ts";
import { buildInventory } from "./inventory.ts";
import { buildKit } from "./kit.ts";
import { paths } from "./paths.ts";

const { values } = parseArgs({ options: { version: { type: "string" } } });

const declared = (
  JSON.parse(readFileSync(paths.packageJson, "utf-8")) as { version: string }
).version;

// Outside a release the version is semantic-release's placeholder.
const version =
  values.version ??
  (declared === "0.0.0-semantic-release" ? "0.0.0-dev" : declared);

const started = Date.now();

rmSync(paths.out, { force: true, recursive: true });

mkdirSync(paths.out, { recursive: true });

const write = (file: string, content: string) =>
  writeFileSync(path.resolve(paths.out, file), content);

const css = buildCss();

write("kit.css", css.kitCss);

const inventory = buildInventory();

await buildKit(css.kitCss, version);

const cards = await buildCards(css, version);

for (const [file, content] of Object.entries(
  buildDocs({ cards, css, inventory, version })
)) {
  write(file, content);
}

write(
  "_adherence.oxlintrc.json",
  `${JSON.stringify(buildAdherence(css), null, 2)}\n`
);

checkBundle({ cards, css, inventory, version });

console.log(
  `design-system ${version}: ${css.tokens.length} tokens, ${inventory.components.length} components, ${css.icons.length} icons, ${cards.length} cards in ${Math.round((Date.now() - started) / 100) / 10}s → dist/design-system`
);
