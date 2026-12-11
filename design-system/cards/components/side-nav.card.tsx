// @dsCard group="Navigation" name="Side nav" subtitle="The apps' left rail at 72px, opening over the page on hover; AgencyMark as its logo, ThemeSwitch at its foot" viewport="900x600" covers="SideNav AgencyMark ThemeSwitch"

import type { SideNavLinkProps } from "@nicertravel/ui";
import { AgencyMark, SideNav, ThemeSwitch } from "@nicertravel/ui";

// The host passes its router's link; a card has no router.
const Link = ({ children, className, onClick, to }: SideNavLinkProps) => (
  <a className={className} href={`#${to}`} onClick={onClick}>
    {children}
  </a>
);

const ITEMS = [
  { icon: "survey", key: "trips", label: "My trips", route: "/trips" },
  { icon: "compass", key: "discover", label: "Discover", route: "/discover" },
  { icon: "portfolio", key: "bookings", label: "Bookings", route: "/bookings" },
  {
    badge: 3,
    icon: "speech",
    key: "community",
    label: "Community",
    route: "/community",
  },
  { icon: "wallet", key: "earnings", label: "Earnings", route: "/earnings" },
];

export default function SideNavCard() {
  return (
    <>
      <SideNav
        footer={<ThemeSwitch />}
        items={ITEMS}
        Link={Link}
        logo={<AgencyMark name="Avenue Two Travel" />}
        pathname="/discover"
      />
      <div className="row beside-rail">
        <span className="label t-xxxs">AgencyMark</span>
        <AgencyMark name="Avenue Two Travel" size="s" />
        <AgencyMark name="Avenue Two Travel" size="m" />
      </div>
    </>
  );
}
