import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { parse } from "postcss";
import type { AtRule, Declaration, Root } from "postcss";
import { compile } from "sass";

import { paths } from "./paths.ts";

export interface Token {
  name: string;
  /** Value as written under `:root`. */
  light: string;
  /** Value as written under `.dark`, when the dark theme overrides it. */
  dark: string | null;
  /** `light` with every var() resolved, for labels and swatches. */
  lightResolved: string;
  darkResolved: string;
}

export interface LocalProperty {
  name: string;
  selector: string;
  value: string;
}

export interface IconGlyph {
  name: string;
  /** The icon font's code point, or "mask" for the SVG-mask icons in styles.sass. */
  glyph: string;
}

export interface TextStyle {
  className: string;
  fontSize: string;
  lineHeight: string;
}

export interface UiClass {
  name: string;
  /** Components whose source renders the class; empty for a class only markup uses. */
  usedBy: string[];
}

export interface CssResult {
  /** The whole stylesheet, every local file inlined as a data URI. */
  kitCss: string;
  tokens: Token[];
  /** Custom properties that only exist inside one component's rule. */
  local: LocalProperty[];
  /** Custom properties read with var() but never defined: a host may set them. */
  hooks: string[];
  icons: IconGlyph[];
  textStyles: TextStyle[];
  classes: UiClass[];
  fonts: string[];
}

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

/** Font formats in the order a browser should prefer them. */
const FONT_PREFERENCE = [".woff2", ".woff", ".ttf"];

const URL_PATTERN = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;

// `%23` is an encoded `#`: a fragment reference inside an inlined SVG.
const isLocal = (target: string) => !/^(data:|https?:|#|%23|\/\/)/.test(target);

const stripQuery = (target: string) => target.replace(/[?#].*$/, "");

const dataUri = (file: string) => {
  const extension = path.extname(file).toLowerCase();
  const mime = MIME[extension];

  if (!mime) {
    throw new Error(`No MIME type for ${file}`);
  }

  if (extension === ".svg") {
    const svg = readFileSync(file, "utf-8").replace(/\s+/g, " ").trim();

    return `data:${mime},${encodeURIComponent(svg)}`;
  }

  return `data:${mime};base64,${readFileSync(file).toString("base64")}`;
};

/** Every relative url() in a declaration, as a data URI. */
const inlineUrls = (value: string, baseDir: string) =>
  value.replace(URL_PATTERN, (match, _quote: string, target: string) =>
    isLocal(target)
      ? `url("${dataUri(path.resolve(baseDir, stripQuery(target)))}")`
      : match
  );

/**
 * A @font-face keeps one source: the most compact format it lists, inlined.
 * The legacy eot and svg sources are dropped.
 */
const inlineFontFace = (rule: AtRule, baseDir: string) => {
  const sources = rule.nodes?.filter(
    (node): node is Declaration => node.type === "decl" && node.prop === "src"
  );

  if (!sources?.length) {
    return;
  }

  const targets = sources
    .flatMap((source) =>
      [...source.value.matchAll(URL_PATTERN)].map((match) => match[2] ?? "")
    )
    .filter(isLocal)
    .map(stripQuery);

  if (targets.length === 0) {
    // Already inlined when its file was imported.
    return;
  }

  const best = FONT_PREFERENCE.map((extension) =>
    targets.find((target) => path.extname(target).toLowerCase() === extension)
  ).find(Boolean);

  if (!best) {
    throw new Error(
      `No usable font source in ${rule.toString().slice(0, 120)}`
    );
  }

  const format = path.extname(best).slice(1);

  for (const source of sources.slice(1)) {
    source.remove();
  }

  sources[0]?.assign({
    value: `url("${dataUri(path.resolve(baseDir, best))}") format("${format}")`,
  });
};

/** Inlines a parsed stylesheet's fonts and images, resolving against its own folder. */
const inlineAssets = (tree: Root, baseDir: string) => {
  tree.walkAtRules("font-face", (rule) => inlineFontFace(rule, baseDir));
  tree.walkDecls((decl) => {
    if (
      decl.parent?.type === "atrule" &&
      (decl.parent as AtRule).name === "font-face"
    ) {
      return;
    }

    if (decl.value.includes("url(")) {
      decl.value = inlineUrls(decl.value, baseDir);
    }
  });
};

/** Replaces `@import "./x.css"` with the file's rules, inlined in turn. */
const inlineImports = (tree: Root, baseDir: string) => {
  tree.walkAtRules("import", (rule) => {
    const target = rule.params.replace(/^url\(|\)$/g, "").replace(/['"]/g, "");

    if (!isLocal(target)) {
      return;
    }

    const file = path.resolve(baseDir, target);
    const imported = parse(readFileSync(file, "utf-8"), { from: file });
    inlineImports(imported, path.dirname(file));
    inlineAssets(imported, path.dirname(file));
    rule.replaceWith(imported.nodes);
  });
};

const resolveVars = (
  value: string,
  scope: Map<string, string>,
  depth = 0
): string => {
  if (depth > 10 || !value.includes("var(")) {
    return value;
  }

  const next = value.replace(
    /var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/g,
    (match, name: string, fallback?: string) => {
      const found = scope.get(name);

      if (found !== undefined) {
        return found;
      }

      return fallback === undefined ? match : fallback.trim();
    }
  );

  return next === value ? value : resolveVars(next, scope, depth + 1);
};

const ROOT_SELECTORS = new Set([":root"]);
const DARK_SELECTORS = new Set([".dark"]);

const collectTokens = (tree: Root) => {
  const light = new Map<string, string>();
  const dark = new Map<string, string>();
  const local: LocalProperty[] = [];
  const defined = new Set<string>();
  const used = new Set<string>();

  tree.walkDecls((decl) => {
    for (const match of decl.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
      used.add(match[1] ?? "");
    }

    if (!decl.prop.startsWith("--")) {
      return;
    }

    defined.add(decl.prop);

    const selector =
      decl.parent?.type === "rule"
        ? (decl.parent as { selector: string }).selector
        : "";

    if (ROOT_SELECTORS.has(selector)) {
      light.set(decl.prop, decl.value);
    } else if (DARK_SELECTORS.has(selector)) {
      dark.set(decl.prop, decl.value);
    } else {
      local.push({ name: decl.prop, selector, value: decl.value });
    }
  });

  const darkScope = new Map([...light, ...dark]);

  const tokens: Token[] = [...light].map(([name, value]) => {
    const darkValue = dark.get(name) ?? null;

    return {
      dark: darkValue,
      darkResolved: resolveVars(darkValue ?? value, darkScope),
      light: value,
      lightResolved: resolveVars(value, light),
      name,
    };
  });

  const orphanDark = [...dark.keys()].filter((name) => !light.has(name));

  if (orphanDark.length > 0) {
    throw new Error(`Tokens defined only in .dark: ${orphanDark.join(", ")}`);
  }

  const hooks = [...used]
    .filter((name) => name && !defined.has(name))
    .toSorted();

  return { hooks, local, tokens };
};

const collectIcons = (tree: Root) => {
  const icons = new Map<string, string>();
  tree.walkRules((rule) => {
    for (const selector of rule.selectors) {
      const match = /\.icon-([\w-]+)::?before$/.exec(selector.trim());

      if (!match?.[1]) {
        continue;
      }

      const content = rule.nodes.find(
        (node): node is Declaration =>
          node.type === "decl" && node.prop === "content"
      );

      const mask = rule.nodes.some(
        (node) =>
          node.type === "decl" &&
          (node.prop === "mask" || node.prop === "-webkit-mask")
      );

      const glyph = content?.value.replace(/['"]/g, "") ?? "";

      if (mask) {
        icons.set(match[1], "mask");
      } else if (glyph && !icons.has(match[1])) {
        icons.set(match[1], glyph);
      }
    }
  });

  return [...icons]
    .map(([name, glyph]) => ({ glyph, name }))
    .toSorted((a, b) => a.name.localeCompare(b.name));
};

const collectTextStyles = (tree: Root) => {
  const styles: TextStyle[] = [];
  tree.each((node) => {
    // `@extend .t-xs` elsewhere adds selectors to the rule: `.t-xs, .ui-tag`.
    const own =
      node.type === "rule"
        ? node.selectors.find((selector) => /^\.t-[a-z]+$/.test(selector))
        : undefined;

    if (node.type !== "rule" || !own) {
      return;
    }

    const value = (prop: string) =>
      node.nodes.find(
        (child): child is Declaration =>
          child.type === "decl" && child.prop === prop
      )?.value ?? "";

    styles.push({
      className: own.slice(1),
      fontSize: value("font-size"),
      lineHeight: value("line-height"),
    });
  });

  return styles;
};

/** Every top-level `.ui-*` class, with the component files that render it. */
const collectClasses = (tree: Root) => {
  const names = new Set<string>();
  tree.walkRules((rule) => {
    for (const match of rule.selector.matchAll(/\.(ui-[a-z][\w-]*)/g)) {
      // `.ui-button` but not `.ui-button-group`'s parts written as `.ui-button .x`.
      names.add(match[1] ?? "");
    }
  });

  const sources = readdirSync(paths.components)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => ({
      file,
      text: readFileSync(path.resolve(paths.components, file), "utf-8"),
    }));

  return [...names]
    .filter(Boolean)
    .toSorted()
    .map((name) => ({
      name,
      usedBy: sources
        .filter(({ text }) =>
          new RegExp(`["'\`\\s]${name}(?![\\w-])`).test(text)
        )
        .map(({ file }) => file.replace(/\.tsx$/, "")),
    }));
};

const collectFonts = (tree: Root) => {
  const fonts = new Set<string>();
  tree.walkAtRules("font-face", (rule) => {
    rule.walkDecls("font-family", (decl) => {
      fonts.add(decl.value.replace(/['"]/g, ""));
    });
  });
  tree.walkAtRules("import", (rule) => {
    for (const match of rule.params.matchAll(/family=([^:&]+)/g)) {
      fonts.add(decodeURIComponent(match[1] ?? "").replace(/\+/g, " "));
    }
  });

  return [...fonts].toSorted();
};

export const buildCss = (): CssResult => {
  const baseDir = path.dirname(paths.styles);
  const { css } = compile(paths.styles, { style: "expanded" });
  const tree = parse(css, { from: paths.styles });

  tree.walkAtRules("charset", (rule) => {
    rule.remove();
  });
  inlineImports(tree, baseDir);
  inlineAssets(tree, baseDir);

  const first = tree.first;

  if (
    first?.type !== "atrule" ||
    first.name !== "import" ||
    !first.params.includes("fonts.googleapis.com")
  ) {
    throw new Error(
      "The Google Fonts @import is no longer the stylesheet's first rule"
    );
  }

  const kitCss = tree.toString();

  const leftover = [...kitCss.matchAll(URL_PATTERN)]
    .map((match) => match[2] ?? "")
    .filter(isLocal);

  if (leftover.length > 0) {
    throw new Error(`Relative url() left in kit.css: ${leftover.join(", ")}`);
  }

  const { hooks, local, tokens } = collectTokens(tree);

  return {
    classes: collectClasses(tree),
    fonts: collectFonts(tree),
    hooks,
    icons: collectIcons(tree),
    kitCss,
    local,
    textStyles: collectTextStyles(tree),
    tokens,
  };
};
