import styled from "styled-components";

import type { SegmentDetailCustom } from "../../../types";
import Appointment from "../modules/Appointment";

export default function Custom({ segment }: { segment: SegmentDetailCustom }) {
  return (
    <Styles className="segment-modules">
      <Appointment date={segment.startDateTime} location={segment.location} />
    </Styles>
  );
}

// Styles
const Styles = styled.div``;
