import { useEffect, useState } from "react";

/**
 * Booking's mobile/desktop split (its `useIsMobile`): below 1024px the apps
 * lay a screen out for a phone — bottom tabs, full-screen views — rather
 * than squeezing the desktop one.
 */
const PHONE_LAYOUT = "(max-width: 1023px)";

/**
 * Whether a screen takes its phone layout. For what is laid out differently,
 * not just styled: a media query in CSS covers the rest.
 */
export const usePhoneLayout = (): boolean => {
  const [phone, setPhone] = useState(
    () => window.matchMedia(PHONE_LAYOUT).matches
  );

  useEffect(() => {
    const query = window.matchMedia(PHONE_LAYOUT);
    const onChange = () => setPhone(query.matches);
    query.addEventListener("change", onChange);

    return () => query.removeEventListener("change", onChange);
  }, []);

  return phone;
};
