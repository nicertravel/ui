// @dsCard group="Forms" name="Calendar" subtitle="CalendarV2, two months, the range a DateInputV2 opens" viewport="900x620" covers="CalendarV2"

import { CalendarV2 } from "@nicertravel/ui";
import { useState } from "react";

export default function CalendarCard() {
  const [visible, setVisible] = useState(true);

  return (
    <CalendarV2
      defaultFrom="2027-03-04"
      defaultTo="2027-03-11"
      double
      initialViewDate="2027-03-01"
      onChange={() => null}
      setVisible={setVisible}
      visible={visible}
    />
  );
}
