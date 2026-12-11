// The kit as one browser script for HTML mocks and artifacts: React, React DOM,
// styled-components and the kit's CSS travel inside it, so a page needs only
//   <script src="https://cdn.jsdelivr.net/npm/@nicertravel/ui@<version>/dist/design-system/kit.js">
// and then reads everything from `window.NicerUI`.
// @types/react is `export =`, which `export * as React` cannot re-export.
// oxlint-disable-next-line unicorn/prefer-export-from
import * as React from "react";
import type { ReactNode } from "react";
import * as ReactDOMBase from "react-dom";
import * as ReactDOMClient from "react-dom/client";
import kitCss from "virtual:nicer-kit-css";

import StatusManager from "../../src/components/StatusManager";
import ThemeContext from "../../src/contexts/ThemeContext";
import type {
  ThemeContextValue,
  ThemeName,
} from "../../src/contexts/ThemeContext";

export * from "../../src/index";

export const version = __NICER_UI_VERSION__;

export { React };

export * as jsxRuntime from "react/jsx-runtime";

export * as styled from "styled-components";

export const ReactDOM = { ...ReactDOMBase, ...ReactDOMClient };

/** Adds the kit's stylesheet once, unless the page already links kit.css. */
export const injectStyles = () => {
  if (
    document.querySelector("style[data-nicer-kit], link[data-nicer-kit-css]")
  ) {
    return;
  }

  const style = document.createElement("style");
  style.dataset.nicerKit = version;
  style.textContent = kitCss;
  document.head.prepend(style);
};

/** Shows the light or dark theme. Never saved: a mock has no visitor to remember. */
export const setTheme = (theme: ThemeName) => {
  document.body.classList.remove(theme === "dark" ? "light" : "dark");
  document.body.classList.add(theme);
};

interface KitThemeProps {
  children: ReactNode;
  initial?: ThemeName;
}

/**
 * The theme context for mocks. `ThemeProvider` reads and writes localStorage,
 * which throws inside sandboxed frames such as artifacts.
 */
export const KitTheme = ({ children, initial = "light" }: KitThemeProps) => {
  const [theme, setThemeState] = React.useState<ThemeName>(initial);
  React.useLayoutEffect(() => {
    setTheme(theme);
  }, [theme]);

  const value = React.useMemo<ThemeContextValue>(
    () => [theme, (next) => setThemeState(next)],
    [theme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

/**
 * Renders a mock into `target` with the theme and the toast manager in place,
 * so `StatusContext` and `ThemeSwitch` work as they do in the apps.
 */
export const render = (
  node: ReactNode,
  target: Element | string = "#root",
  options: { theme?: ThemeName } = {}
) => {
  const element =
    typeof target === "string" ? document.querySelector(target) : target;

  if (!element) {
    throw new Error(`NicerUI.render: nothing matches ${String(target)}`);
  }

  const root = ReactDOMClient.createRoot(element);
  root.render(
    <KitTheme initial={options.theme}>
      <StatusManager>{node}</StatusManager>
    </KitTheme>
  );

  return root;
};

injectStyles();

// Babel standalone's classic JSX runtime calls the global React.createElement.
// A page that already loaded another React keeps it, and hears about the clash.
const globals = window as unknown as {
  React?: { version?: string };
  ReactDOM?: unknown;
};

if (globals.React && globals.React.version !== React.version) {
  console.warn(
    `NicerUI: the page loaded React ${String(globals.React.version)}; the kit renders with React ${React.version}. Use one React.`
  );
}

globals.React ??= React;

globals.ReactDOM ??= ReactDOM;
