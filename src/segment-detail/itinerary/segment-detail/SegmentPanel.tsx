import type { ReactNode } from "react";
import styled from "styled-components";

import PhotoBanner from "../../shared/components/PhotoBanner";
import type { SegmentDetailSegment } from "../../types";
import type { AdvisorBlocks } from "./ItinerarySegmentDetail";

/**
 * A segment's whole panel in the advisor's drawer, for the types whose view
 * is a block of the traveler's trip: the photos and name the trip's segment
 * header shows, the same block, then the advisor's own blocks. The activity
 * panel's composition, which is the portal drawer's.
 */
export default function SegmentPanel({
  advisor,
  children,
  placeholder = true,
  segment,
}: {
  advisor?: AdvisorBlocks;
  children: ReactNode;
  /** Off, a segment without photos starts at its title. */
  placeholder?: boolean;
  segment: SegmentDetailSegment;
}) {
  const photos = (segment.images ?? [])
    .map((image) => image.url)
    .filter((url): url is string => Boolean(url));

  const cover = photos.length > 0 || placeholder;

  return (
    <Styles className={cover ? undefined : "no-cover"}>
      {photos.length > 0 ? (
        <PhotoBanner height={320} photos={photos} />
      ) : cover ? (
        <div className="photo-placeholder ui-image-placeholder" />
      ) : null}

      <div className="body">
        {segment.title ? <h2 className="t-m">{segment.title}</h2> : null}
        {children}
        {advisor?.editor}
        {advisor?.booking}
        {advisor?.insights}
      </div>
    </Styles>
  );
}

const Styles = styled.div`
  .photo-placeholder {
    height: 320px;
  }

  .body {
    padding: 40px 40px 80px;
    display: flex;
    flex-direction: column;
    gap: 40px;
  }

  /* Without a photo, the title sits where the drawer's close button floats. */
  &.no-cover .body > h2:first-child {
    padding-right: 40px;
  }

  /* The trip page's block rhythm (its Modules), which these views expect. */
  .segment-modules {
    display: flex;
    flex-direction: column;
    gap: 48px;
    padding-top: 0;
  }

  h3 {
    margin-bottom: 24px;
  }
`;
