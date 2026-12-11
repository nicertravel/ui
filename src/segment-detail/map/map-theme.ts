import { useEffect, useState } from "react";

/** Nicer's own light style — the one every map in the portal and booking uses. */
export const NICER_MAP_STYLE =
  "mapbox://styles/martinpriotti-tripventures/cltrirqnt010q01p503q43wnm";

/**
 * Mapbox's dark basemap. The Nicer style is a light one: on a dark page it
 * blasted a white rectangle, and the pastel pins washed out on it.
 */
export const DARK_MAP_STYLE = "mapbox://styles/mapbox/dark-v11";

/**
 * Satellite imagery WITH street labels — the version that still tells you
 * where you are. Theme-independent: photography has no light/dark variant.
 */
export const SATELLITE_MAP_STYLE =
  "mapbox://styles/mapbox/satellite-streets-v12";

/**
 * Dark mode, read off the DOM rather than a React context.
 *
 * Both apps mark the theme the same way — `document.body` carries `dark` or
 * `light` (see each app's Theme component, and the `.dark` selectors in the
 * UI package's stylesheet) — so a shared component can follow the theme
 * without either app having to hand it down.
 */
export function useIsDarkTheme(): boolean {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== "undefined" &&
      document.body.classList.contains("dark")
  );

  useEffect(() => {
    const update = () => setIsDark(document.body.classList.contains("dark"));
    update();

    const observer = new MutationObserver(update);
    observer.observe(document.body, {
      attributeFilter: ["class"],
      attributes: true,
    });

    return () => observer.disconnect();
  }, []);

  return isDark;
}

/** The basemap that matches the current theme. */
export function useMapStyle(): string {
  return useIsDarkTheme() ? DARK_MAP_STYLE : NICER_MAP_STYLE;
}
