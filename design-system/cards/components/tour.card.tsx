// @dsCard group="Feedback" name="Tour" subtitle="One tour per section: a spotlight on the target and the step's card beside it" viewport="900x520" covers="Tour"

import { Button, Tour } from "@nicertravel/ui";
import { useState } from "react";

export default function TourCard() {
  const [run, setRun] = useState(true);

  return (
    <>
      <div className="row">
        <Button
          buttonType="primary"
          id="tour-new-trip"
          label="Create trip"
          size="m"
        />
        <Button buttonType="secondary" label="Import itinerary" size="m" />
      </div>
      <Tour
        run={run}
        setRun={setRun}
        steps={[
          {
            content:
              "Start a trip from scratch, or from a template your agency shares.",
            target: "#tour-new-trip",
            title: "Create a trip",
          },
        ]}
      />
    </>
  );
}
