// @dsCard group="Overlays" name="Detail drawer" subtitle="THE side panel for details and forms: 640px from the right, actions in the bottom bar" viewport="1280x720" covers="DetailDrawer"

import { DetailDrawer, Tag } from "@nicertravel/ui";
import { useState } from "react";

export default function DetailDrawerCard() {
  const [, setVisible] = useState(true);

  return (
    <DetailDrawer
      buttons={[
        { buttonType: "secondary", label: "Remove", size: "l" },
        { buttonType: "primary", label: "Book", size: "l" },
      ]}
      onShare={() => null}
      setVisible={setVisible}
    >
      <div className="drawer-body stack">
        <h2 className="t-m">Hotel Avenida Palace</h2>
        <Tag label="Pending" type="warning" />
        <p className="t-xs">Mar 4 – Mar 11, 2027 · 1 room · 2 guests</p>
      </div>
    </DetailDrawer>
  );
}
