/** Reload once when a tab from a previous release requests a removed lazy chunk. */
export const recoverStaleAssets = (): void => {
  window.addEventListener("vite:preloadError", (event) => {
    const key = "nicer:asset-reload-at";

    try {
      const previous = Number(sessionStorage.getItem(key) || 0);

      if (Date.now() - previous < 60_000) {
        return;
      }

      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      return; // Do not risk a reload loop if storage is unavailable.
    }

    event.preventDefault();
    window.location.reload();
  });
};

/** How often an open tab asks whether a newer release was deployed. */
const RELEASE_CHECK_MS = 5 * 60_000;

/** The hashed entry script a Vite build names in its `index.html`. */
const ENTRY_SCRIPT =
  /<script[^>]+type="module"[^>]+src="([^"]*\/assets\/[^"]+\.js)"/u;

/** The entry script this tab runs, as the served `index.html` names it. */
const runningEntry = (): string | undefined =>
  document
    .querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]')
    ?.getAttribute("src") ?? undefined;

/** A tab out of view this long has no half-typed work anyone is watching. */
const AWAY_MS = 30 * 60_000;

/**
 * Reload a tab left open across a deploy, so it stops running a bundle whose
 * API routes may be gone. Every few minutes the app's own `index.html` is
 * read without cache and its entry script compared with the one this tab
 * loaded: a different hash is a newer release. The reload only happens to a
 * tab that has been out of view for half an hour (in the background, or the
 * moment the person comes back to it), so a form someone is filling in is
 * never reloaded under them, and at most once a minute in case the HTML and
 * the tab never agree.
 */
export const reloadOnNewRelease = (): void => {
  const running = runningEntry();

  if (!running) {
    return; // Not a Vite build (or a dev server): nothing to compare.
  }

  let stale = false;

  let hiddenSince =
    document.visibilityState === "hidden" ? Date.now() : undefined;

  const awayLongEnough = (): boolean =>
    hiddenSince !== undefined && Date.now() - hiddenSince >= AWAY_MS;

  const reload = (): void => {
    const key = "nicer:release-reload-at";

    try {
      const previous = Number(sessionStorage.getItem(key) || 0);

      if (Date.now() - previous < 60_000) {
        return;
      }

      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      return; // Do not risk a reload loop if storage is unavailable.
    }

    window.location.reload();
  };

  const check = async (): Promise<void> => {
    if (stale) {
      return;
    }

    try {
      const response = await fetch("/", {
        cache: "no-store",
        credentials: "same-origin",
      });

      if (!response.ok) {
        return;
      }

      const served = ENTRY_SCRIPT.exec(await response.text())?.[1];
      stale = Boolean(served) && served !== running;
    } catch {
      // Offline or the host is down: try again on the next tick.
    }
  };

  window.setInterval(() => {
    void check().then(() => {
      if (stale && awayLongEnough()) {
        reload();
      }
    });
  }, RELEASE_CHECK_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      hiddenSince = Date.now();

      return;
    }

    const wasAway = awayLongEnough();
    hiddenSince = undefined;

    if (wasAway) {
      void check().then(() => {
        if (stale) {
          reload();
        }
      });
    }
  });
};
