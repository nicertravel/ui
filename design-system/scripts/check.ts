import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { classExclusions, componentExclusions } from "../config/coverage.ts";
import type { Exclusion } from "../config/coverage.ts";
import type { Card } from "./cards.ts";
import type { CssResult } from "./css.ts";
import type { Inventory } from "./inventory.ts";
import { paths } from "./paths.ts";

/** Upper bounds that catch a dependency bundled by mistake (aws-rum-web was 270 KB). */
const LIMITS = { "kit.css": 300 * 1024, "kit.js": 1024 * 1024 };

const MARKER_LINE =
  /^<!-- @dsCard group="[^"]+" name="[^"]+" subtitle="[^"]*" viewport="\d+x\d+" -->$/;

interface CheckInput {
  cards: Card[];
  css: CssResult;
  inventory: Inventory;
  version: string;
}

const checkExclusions = (
  kind: string,
  exclusions: Exclusion[],
  known: Set<string>
) =>
  exclusions.flatMap(({ name, reason }) => [
    ...(known.has(name)
      ? []
      : [`${kind} exclusion ${name} names nothing the kit has`]),
    ...(reason.trim().length >= 40
      ? []
      : [`${kind} exclusion ${name} needs a real reason`]),
  ]);

/** Fails the build on anything a mock could be misled by. */
export const checkBundle = ({ cards, css, inventory, version }: CheckInput) => {
  const problems: string[] = [];

  // Every component has a card, or an exclusion saying why not.
  const components = new Set(
    inventory.components.map((component) => component.name)
  );

  const covered = new Set(cards.flatMap((card) => card.covers));

  const excluded = new Set(
    componentExclusions.map((exclusion) => exclusion.name)
  );

  problems.push(
    ...checkExclusions("Component", componentExclusions, components)
  );

  for (const name of components) {
    if (!covered.has(name) && !excluded.has(name)) {
      problems.push(
        `${name} has no preview card and no exclusion in config/coverage.ts`
      );
    }

    if (covered.has(name) && excluded.has(name)) {
      problems.push(`${name} has a card and an exclusion: drop the exclusion`);
    }
  }

  for (const name of covered) {
    if (!components.has(name)) {
      problems.push(`A card covers ${name}, which the kit does not export`);
    }
  }

  // Every class no component renders is shown by a pattern card, or excluded.
  const classes = new Set(css.classes.map((uiClass) => uiClass.name));
  const shown = new Set(cards.flatMap((card) => card.classes));

  const excludedClasses = new Set(
    classExclusions.map((exclusion) => exclusion.name)
  );

  problems.push(...checkExclusions("Class", classExclusions, classes));

  for (const uiClass of css.classes) {
    if (
      uiClass.usedBy.length === 0 &&
      !shown.has(uiClass.name) &&
      !excludedClasses.has(uiClass.name)
    ) {
      problems.push(
        `.${uiClass.name} is rendered by no component and shown by no pattern card`
      );
    }
  }

  // Card files: the marker on line 2, unique names, viewports that parse.
  const preview = path.resolve(paths.out, "preview");
  const names = new Map<string, string>();

  for (const file of readdirSync(preview).filter((name) =>
    name.endsWith(".html")
  )) {
    const line =
      readFileSync(path.resolve(preview, file), "utf-8").split("\n")[1] ?? "";

    if (!MARKER_LINE.test(line)) {
      problems.push(`preview/${file}: line 2 is not a valid @dsCard marker`);
    }
  }

  for (const card of cards) {
    const key = `${card.group}/${card.name}`;
    const other = names.get(key);

    if (other) {
      problems.push(`Cards ${other} and ${card.file} share the name ${key}`);
    }

    names.set(key, card.file);
  }

  // kit.css stands alone: no file it would have to fetch beside it.
  const kitCss = readFileSync(path.resolve(paths.out, "kit.css"), "utf-8");

  for (const [, url] of kitCss.matchAll(/url\(\s*["']?([^"')]+)/g)) {
    if (url && !/^(data:|https:|#|%23)/.test(url)) {
      problems.push(`kit.css points to ${url}, which does not travel with it`);
    }
  }

  for (const [file, limit] of Object.entries(LIMITS)) {
    const size = statSync(path.resolve(paths.out, file)).size;

    if (size > limit) {
      problems.push(
        `${file} is ${Math.round(size / 1024)} KB, over its ${limit / 1024} KB limit`
      );
    }
  }

  const skill = readFileSync(path.resolve(paths.out, "SKILL.md"), "utf-8");

  if (!skill.includes(version)) {
    problems.push(`SKILL.md does not name version ${version}`);
  }

  const kitJs = readFileSync(path.resolve(paths.out, "kit.js"), "utf-8");

  if (
    ![`"${version}"`, `\`${version}\``, `'${version}'`].some((quoted) =>
      kitJs.includes(quoted)
    )
  ) {
    problems.push(`kit.js does not carry version ${version}`);
  }

  if (problems.length > 0) {
    throw new Error(
      `The design system bundle failed its checks:\n- ${problems.join("\n- ")}`
    );
  }
};
