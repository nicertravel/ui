import path from "node:path";

import { build } from "vite-plus/pack";

import { paths, root } from "./paths.ts";

const VIRTUAL_CSS = "virtual:nicer-kit-css";
const RESOLVED_CSS = "\0nicer-kit-css";

/**
 * Builds kit.js: the kit, React, React DOM and styled-components in one IIFE
 * that sets `window.NicerUI`. React 19 ships no UMD build, so a page cannot
 * load React as a global from a CDN; bundling it is the only setup that works
 * under an artifact's script policy (cdnjs, jsDelivr and unpkg only).
 */
export const buildKit = async (kitCss: string, version: string) => {
  await build({
    alias: {
      "aws-rum-web": path.resolve(root, "design-system/kit/rum-stub.ts"),
      "react-map-gl/mapbox": path.resolve(
        root,
        "design-system/kit/heavy-stub.tsx"
      ),
      streamdown: path.resolve(root, "design-system/kit/heavy-stub.tsx"),
      "swiper/modules": path.resolve(root, "design-system/kit/heavy-stub.tsx"),
      "swiper/react": path.resolve(root, "design-system/kit/heavy-stub.tsx"),
    },
    clean: false,
    // Ignore the library's own pack block in vite.config.ts.
    config: false,
    define: {
      __NICER_UI_VERSION__: JSON.stringify(version),
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
    deps: { alwaysBundle: [/.*/] },
    dts: false,
    entry: { kit: paths.kitEntry },
    failOnWarn: true,
    format: "iife",
    globalName: "NicerUI",
    loader: { ".jpg": "dataurl", ".png": "dataurl", ".svg": "dataurl" },
    logLevel: "warn",
    minify: true,
    outDir: paths.out,
    // tsdown names IIFE output `[name].iife.js` unless told otherwise.
    outputOptions: { entryFileNames: "[name].js" },
    platform: "browser",
    plugins: [
      {
        load: (id: string) =>
          id === RESOLVED_CSS
            ? `export default ${JSON.stringify(kitCss)};`
            : null,
        name: "nicer-kit-css",
        resolveId: (id: string) => (id === VIRTUAL_CSS ? RESOLVED_CSS : null),
      },
    ],
    // react-error-boundary and react-joyride mark themselves "use client".
    suppressWarnings: [/use client/i],
    target: "es2022",
    tsconfig: path.resolve(root, "tsconfig.design-system.json"),
  });
};
