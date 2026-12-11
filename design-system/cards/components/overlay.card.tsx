// @dsCard group="Overlays" name="Overlay" subtitle="The scrim every popup sits on (Modal, CalendarV2); a click outside closes" viewport="760x360" covers="Overlay"

import { Overlay } from "@nicertravel/ui";

export default function OverlayCard() {
  return (
    <Overlay onClose={() => null}>
      <div className="panel stack">
        <p className="t-s">Anything a popup holds</p>
        <p className="t-xs label">Overlay centres it over the dimmed page.</p>
      </div>
    </Overlay>
  );
}
