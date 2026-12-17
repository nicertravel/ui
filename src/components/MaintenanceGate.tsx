import { useEffect, useState } from "react";
import type { ReactNode } from "react";

/** Frequent enough to lift the curtain minutes after ops flips the flag off. */
const POLL_MS = 60_000;

interface Props {
  /** The app's API origin (VITE_APP_API_URL). Empty disables the gate. */
  apiUrl: string;
  /** This deployment protects config reads with Cognito. Guests skip the gate. */
  getToken?: () => Promise<string | null | void>;
  /**
   * Calls `onSignIn` whenever someone signs in and returns an unsubscribe, so
   * the gate reads the flag at sign-in as well as at load. The host owns the
   * auth library: `(onSignIn) => Hub.listen("auth", ...)` with Amplify.
   */
  subscribeToSignIn?: (onSignIn: () => void) => () => void;
  children: ReactNode;
}

/**
 * The flag, or undefined when it cannot be read: no session, an error answer,
 * a network failure. Undefined leaves the screen as it is (fail open).
 */
const readFlag = async (
  apiUrl: string,
  getToken: Props["getToken"]
): Promise<boolean | undefined> => {
  try {
    const token = await getToken?.();

    if (getToken && !token) {
      return undefined;
    }

    const response = await fetch(
      `${apiUrl.replace(/\/+$/, "")}/config/AppVersion/web`,
      token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
    );

    if (!response.ok) {
      return undefined;
    }

    const data: unknown = await response.json();

    return typeof data === "object" &&
      data !== null &&
      "isUnderMaintenance" in data &&
      typeof data.isUnderMaintenance === "boolean"
      ? data.isUnderMaintenance
      : false;
  } catch {
    /* Fail open — never block the app on a config read. */
    return undefined;
  }
};

/**
 * The web twin of the native app's version gate: a kill switch for deploys.
 *
 * Reads authenticated `GET /config/AppVersion/web` — the same config resource
 * the native app checks at cold start — and takes over the screen while its
 * `isUnderMaintenance` flag is on. Ops flips the flag with the admin
 * `POST /config/AppVersion` (versionCode "web"); no frontend deploy involved.
 *
 * Reads the flag when the app loads and when someone signs in, not on a
 * timer: every read is an API call and a RUM event in every open tab. Only
 * while the curtain is down does it poll, so it lifts on its own once ops
 * turns the flag off.
 *
 * Fails OPEN, like the native gate: a network error, a missing row or an
 * unexpected payload renders the app normally. Being unable to read the flag
 * must never take the product down.
 */
export default function MaintenanceGate({
  apiUrl,
  children,
  getToken,
  subscribeToSignIn,
}: Props) {
  const [underMaintenance, setUnderMaintenance] = useState(false);
  const [signIns, setSignIns] = useState(0);

  useEffect(
    () => subscribeToSignIn?.(() => setSignIns((count) => count + 1)),
    [subscribeToSignIn]
  );

  useEffect(() => {
    if (!apiUrl) {
      return;
    }

    let cancelled = false;

    void readFlag(apiUrl, getToken).then((flag) => {
      if (!cancelled && flag !== undefined) {
        setUnderMaintenance(flag);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [apiUrl, getToken, signIns]);

  // Polls only behind the curtain, to lift it when the flag goes off.
  useEffect(() => {
    if (!apiUrl || !underMaintenance) {
      return;
    }

    let cancelled = false;

    const timer = setInterval(() => {
      void readFlag(apiUrl, getToken).then((flag) => {
        if (!cancelled && flag !== undefined) {
          setUnderMaintenance(flag);
        }
      });
    }, POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [apiUrl, getToken, underMaintenance]);

  if (!underMaintenance) {
    return <>{children}</>;
  }

  return (
    <main className="ui-maintenance" role="status">
      <p className="brand wordmark">nicer.</p>
      <h1 className="t-m">We&rsquo;ll be right back</h1>
      <p className="t-xs">
        We&rsquo;re making some improvements to Nicer. This usually takes a few
        minutes — the page will come back on its own, no need to refresh.
      </p>
    </main>
  );
}
