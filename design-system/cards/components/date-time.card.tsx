// @dsCard group="Forms" name="Dates and times" subtitle="DateInputV2 (typed MM-DD-YYYY, opens CalendarV2), TimeInput" viewport="760x200" covers="DateInputV2 TimeInput"

import { DateInputV2, TimeInput } from "@nicertravel/ui";
import { useState } from "react";

export default function DateTimeCard() {
  const [, setCalendarVisible] = useState(false);

  return (
    <div className="cols">
      <DateInputV2 label="Check-in" setCalendarVisible={setCalendarVisible} />
      <DateInputV2
        error="Check-out comes after check-in"
        label="Check-out"
        setCalendarVisible={setCalendarVisible}
      />
      <TimeInput defaultTime="14:30" />
    </div>
  );
}
