import { useState } from "react";
import type { ReactNode } from "react";
import styled, { keyframes } from "styled-components";

import { Icon } from "../../kit";
import type { ImageKind } from "../../kit";
import GalleryViewer from "./GalleryViewer";
import SwipeGallery from "./SwipeGallery";

/** Dots stay readable up to here — beyond, a counter carries the position. */
const MAX_DOTS = 12;

interface Props {
  /**
   * A mark the place wears on its photo (a programme's logo, in white art):
   * top-left, on the nav's glass, clear of the centred nav and of the host's
   * controls on the right.
   */
  badge?: ReactNode;
  /** Banner height in px — hosts keep their own (280 is the app's usual). */
  height?: number;
  /** A hotel's photo that fails shows its blurred room, not the glyph. */
  imageKind?: ImageKind;
  /**
   * Its photos are still on their way (a hotel's come with its rates): with
   * none yet, the band breathes in their place instead of rendering nothing.
   */
  pending?: boolean;
  photos: string[];
}

/**
 * THE photo banner, everywhere photos crown a detail: finger-follow swipe
 * (the SwipeGallery track), arrows + dots for pointer users, and a tap opens
 * the shared GalleryViewer starting at the same photo — closing it leaves
 * the banner where the viewer stopped. Large galleries use a counter.
 *
 * Self-contained (classes prefixed, styles owned) so hosts wire it with
 * zero CSS: purchases, the itinerary segment sheets, the web itinerary and
 * the portal's panels all render the exact same behaviour.
 */
export default function PhotoBanner({
  badge,
  height = 280,
  imageKind,
  pending = false,
  photos,
}: Props) {
  const [index, setIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);

  const visible = [...new Set(photos.filter(Boolean))];
  const count = visible.length;
  const active = Math.min(index, Math.max(count - 1, 0));

  if (count === 0 && !pending) {
    return null;
  }

  return (
    <Styles style={{ height }}>
      {count === 0 ? (
        <div className="pb-pending" />
      ) : (
        <SwipeGallery
          activeIndex={active}
          length={count}
          onChange={setIndex}
          renderSlide={(position) => (
            <button
              aria-label="View photo"
              className="pb-open"
              onClick={() => setViewerOpen(true)}
              type="button"
            >
              <img
                alt=""
                className="ui-image-reveal"
                data-image-kind={imageKind}
                src={visible[position]}
              />
            </button>
          )}
        />
      )}

      {badge ? <PhotoBadge>{badge}</PhotoBadge> : null}

      {count > 1 ? (
        <div className="pb-nav">
          <button
            aria-label="Previous photo"
            onClick={() => setIndex((active - 1 + count) % count)}
            type="button"
          >
            <Icon misc name="misc-arrow-left" />
          </button>

          {count <= MAX_DOTS ? (
            <div>
              {visible.map((photo, position) => (
                <figure
                  className={position === active ? "active" : ""}
                  key={photo}
                />
              ))}
            </div>
          ) : (
            <span className="pb-counter">
              {active + 1} / {count}
            </span>
          )}

          <button
            aria-label="Next photo"
            onClick={() => setIndex((active + 1) % count)}
            type="button"
          >
            <Icon misc name="misc-arrow-right" />
          </button>
        </div>
      ) : null}

      {viewerOpen ? (
        <GalleryViewer
          imageKind={imageKind}
          index={active}
          onClose={() => setViewerOpen(false)}
          onIndexChange={setIndex}
          photos={visible}
        />
      ) : null}
    </Styles>
  );
}

/**
 * The banner's badge on its own, for a host's photo-less cover: top-left,
 * on the nav's glass and at its height, so the two read as one set. The
 * host's cover must be positioned.
 */
export const PhotoBadge = styled.div`
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 1;
  height: 28px;
  padding: 0 10px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  pointer-events: none;

  img {
    display: block;
    height: 20px;
    width: auto;
  }
`;

// Styles — the search hotel header's slider grammar, made portable.
const breathe = keyframes`
  to {
    opacity: 0.5;
  }
`;

const Styles = styled.div`
  position: relative;
  width: 100%;
  background: var(--bgSoft);
  overflow: hidden;

  /* Until a photo is whole, its place breathes like Discover's result
     skeletons; the photo then fades in at once (.ui-image-reveal) instead of
     painting down from the top over a blank band. */
  .pb-pending,
  .pb-open::before {
    position: absolute;
    inset: 0;
    background: var(--bgMedium);
    animation: ${breathe} 600ms infinite alternate;

    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }
  }

  .pb-open {
    /* Pinned, not sized: sized buttons drifted short of the band in some
       hosts and stranded the nav on the background. */
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    padding: 0;
    border: none;
    background: none;
    cursor: zoom-in;

    &::before {
      content: "";
    }

    &:has(> img[data-image-loaded], > img[data-image-fallback])::before {
      animation-play-state: paused;
    }

    img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  .pb-nav {
    border-radius: 14px;
    padding: 4px;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    gap: 12px;
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1;

    div {
      display: flex;
      gap: 4px;

      figure {
        width: 4px;
        height: 4px;
        margin: 0;
        border-radius: 50%;
        background: white;
        opacity: 0.5;

        &.active {
          opacity: 1;
        }
      }
    }

    .pb-counter {
      color: white;
      font-size: 11px;
      line-height: 1;
      padding: 0 2px;
      white-space: nowrap;
    }

    button {
      width: 20px;
      height: 20px;
      border: none;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.1);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: 300ms;

      &:hover {
        background: rgba(255, 255, 255, 0.2);
      }
    }
  }
`;
