import { useEffect, useState } from "react";

export interface AirportCoordinates {
  latitude: number;
  longitude: number;
}

export type AirportLookup = (
  iataCode: string
) => Promise<AirportCoordinates | null>;

/**
 * IATA code → coordinates, resolved through whatever airport search the
 * host app already has.
 *
 * Flight offers carry NO coordinates (FlightAirportSchema is city + code +
 * name), so stored flight segments pin their airports at (0, 0) and every
 * flight map rendered empty. The reference service knows where airports
 * are; this asks it once per code — the module cache makes MIA a single
 * request for the whole session, however many segments mention it.
 */
const cache = new Map<string, Promise<AirportCoordinates | null>>();

export const useAirportCoordinates = (
  iataCodes: string[],
  lookup: AirportLookup
): Record<string, AirportCoordinates> => {
  const [resolved, setResolved] = useState<Record<string, AirportCoordinates>>(
    {}
  );

  const key = [...new Set(iataCodes)].sort().join(",");

  useEffect(() => {
    if (!key) {
      return;
    }

    let cancelled = false;

    const resolve = async () => {
      const codes = key.split(",");

      const entries = await Promise.all(
        codes.map(async (code) => {
          let pending = cache.get(code);

          if (!pending) {
            pending = lookup(code).catch(() => null);
            cache.set(code, pending);
          }

          return [code, await pending] as const;
        })
      );

      if (cancelled) {
        return;
      }

      setResolved(
        Object.fromEntries(
          entries.filter(
            (entry): entry is [string, AirportCoordinates] => entry[1] !== null
          )
        )
      );
    };

    resolve();

    return () => {
      cancelled = true;
    };
    // `lookup` is a module-level function in every host — the key is the input.
  }, [key]);

  return resolved;
};
