// TypeScript 7 has no classic compiler API; `unstable/sync` drives tsgo instead.
// `typescript` is pinned to an exact version in package.json because of it.
import { API, SignatureKind, SymbolFlags } from "typescript/unstable/sync";

import { paths, root } from "./paths.ts";

export interface Prop {
  name: string;
  type: string;
  optional: boolean;
  description: string;
}

export interface Component {
  name: string;
  description: string;
  props: Prop[];
  /** Props inherited from DOM element attributes (count only). */
  inheritedProps: number;
}

export interface OtherExport {
  name: string;
  kind: "context" | "function" | "type" | "value";
  signature: string;
  description: string;
}

export interface Inventory {
  components: Component[];
  others: OtherExport[];
}

const isComponentName = (name: string) =>
  /^[A-Z][a-z]/.test(name) && !name.endsWith("Context");

/** A declaration in the kit's own source, not in React's or the DOM's types. */
const isOwn = (declarationPaths: readonly string[]) =>
  declarationPaths.length > 0 &&
  declarationPaths.every((path) => path.includes("/src/"));

export const buildInventory = (): Inventory => {
  const api = new API({ cwd: root });

  try {
    const [project] = api
      .updateSnapshot({ openProjects: [paths.tsconfigApp] })
      .getProjects();

    if (!project) {
      throw new Error(`No project for ${paths.tsconfigApp}`);
    }

    const { checker, program } = project;
    const indexFile = program.getSourceFile(paths.index);

    const moduleSymbol = indexFile
      ? checker.getSymbolAtLocation(indexFile)
      : undefined;

    if (!moduleSymbol) {
      throw new Error(`Cannot read the exports of ${paths.index}`);
    }

    const components: Component[] = [];
    const others: OtherExport[] = [];

    for (const exported of checker.getExportsOfModule(moduleSymbol)) {
      const symbol =
        // oxlint-disable-next-line eslint/no-bitwise -- symbol flags are a bit set.
        exported.flags & SymbolFlags.Alias
          ? checker.getAliasedSymbol(exported)
          : exported;

      const name = exported.name;

      const description = checker
        .getDocumentationCommentOfSymbol(symbol)
        .trim();

      // oxlint-disable-next-line eslint/no-bitwise -- symbol flags are a bit set.
      const isTypeOnly = !(symbol.flags & SymbolFlags.Value);

      if (isTypeOnly) {
        others.push({ description, kind: "type", name, signature: "" });
        continue;
      }

      const type = checker.getTypeOfSymbol(symbol);

      const [signature] = type
        ? checker.getSignaturesOfType(type, SignatureKind.Call)
        : [];

      if (signature && isComponentName(name)) {
        const propsType = checker.getParameterType(signature, 0);
        const all = propsType ? checker.getPropertiesOfType(propsType) : [];

        const own = all.filter((prop) =>
          isOwn(prop.declarations.map((node) => node.path))
        );

        components.push({
          description,
          inheritedProps: all.length - own.length,
          name,
          props: own
            .map((prop) => {
              const propType = checker.getTypeOfSymbol(prop);

              return {
                description: checker
                  .getDocumentationCommentOfSymbol(prop)
                  .trim(),
                name: prop.name,
                // oxlint-disable-next-line eslint/no-bitwise -- symbol flags are a bit set.
                optional: Boolean(prop.flags & SymbolFlags.Optional),
                type: propType ? checker.typeToString(propType) : "unknown",
              };
            })
            .toSorted(
              (a, b) =>
                Number(a.optional) - Number(b.optional) ||
                a.name.localeCompare(b.name)
            ),
        });
        continue;
      }

      others.push({
        description,
        kind: name.endsWith("Context")
          ? "context"
          : signature
            ? "function"
            : "value",
        name,
        signature: type ? checker.typeToString(type) : "",
      });
    }

    components.sort((a, b) => a.name.localeCompare(b.name));
    others.sort(
      (a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name)
    );

    return { components, others };
  } finally {
    api.close();
  }
};
