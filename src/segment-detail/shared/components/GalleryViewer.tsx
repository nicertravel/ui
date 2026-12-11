import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import type { Swiper as SwiperInstance } from "swiper";
import { EffectCreative, Zoom } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { Icon } from "../../kit";
import type { ImageKind } from "../../kit";
import { usePhoneLayout } from "../use-phone-layout";

const SLIDE_MS = 320;

// Past this, dots stop being readable — the counter carries the position.
const MAX_DOTS = 10;

export interface GalleryPhoto {
  id: string;
  imageUri?: string;
}

interface Props {
  /** Extra round button beside close (desktop) / in the accessory row. */
  action?: ReactNode;
  /** So hosts can skin their extras with styled(GalleryViewer). */
  className?: string;
  /**
   * The host owns the keyboard for a moment — an inline editor whose
   * autocomplete claims the arrows, say. Esc and arrows go quiet.
   */
  disableKeys?: boolean;
  /** Rendered beside the counter — the profile's place field lives here. */
  headerExtra?: ReactNode;
  /** A portal leaves the opener's tree: its photos' kind comes along here. */
  imageKind?: ImageKind;
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  /** Plain URLs, or ids + URLs when the host acts on a photo (delete). */
  photos: readonly (string | GalleryPhoto)[];
  /** A pinch, or a double tap or click, zooms into the photo. */
  zoomable?: boolean;
}

/**
 * THE photo viewer (design 13b/13f) — the profile album's, shared.
 *
 * Desktop: the photo fills a solid black panel with the counter and actions
 * in the header, arrows on either side, and a thumb rail to jump. Mobile:
 * the same surface full-screen — swipe to move, dots for position.
 *
 * The track is Swiper on the creative effect: photos come in every aspect
 * ratio, and sliding them past each other made a ragged parade of
 * half-images. The crossfade shows one photo at a time and makes the loop
 * free — no clones, no jump back to the start.
 *
 * `headerExtra` / `action` are how the profile adds its location editor and
 * delete button without the viewer knowing they exist.
 */
export default function GalleryViewer({
  action,
  className,
  disableKeys,
  headerExtra,
  imageKind,
  index,
  onClose,
  onIndexChange,
  photos,
  zoomable = false,
}: Props) {
  // The album viewer is layout-conditional, not just style-conditional.
  const isMobile = usePhoneLayout();
  const railRef = useRef<HTMLDivElement>(null);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);

  const items: GalleryPhoto[] = photos.map((photo) =>
    typeof photo === "string" ? { id: photo, imageUri: photo } : photo
  );

  const count = items.length;

  // Swiper's loop moves slides as it tears down and reports that as a
  // slide change; passed on, it handed the host an index again and the
  // viewer reopened at once. Once closed, it reports nothing more.
  const closed = useRef(false);

  const close = () => {
    closed.current = true;
    onClose();
  };

  const show = (position: number) => {
    swiper?.slideToLoop(position);
  };

  // The host re-indexes (a photo deleted, a banner moved); the track follows.
  useEffect(() => {
    if (swiper && !swiper.destroyed && swiper.realIndex !== index) {
      swiper.slideToLoop(index, 0);
    }
  }, [index, swiper]);

  const go = (step: number) => {
    if (step > 0) {
      swiper?.slideNext();
    } else {
      swiper?.slidePrev();
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (disableKeys) {
        return;
      }

      if (event.key === "Escape") {
        close();
      }

      if (event.key === "ArrowLeft") {
        go(-1);
      }

      if (event.key === "ArrowRight") {
        go(1);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  });

  // Keep the active thumb in view — with a long album, wrapping from the
  // last photo to the first left the rail parked at the far end.
  useEffect(() => {
    railRef.current?.querySelector(".thumb.on")?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [index]);

  return createPortal(
    <Styles className={className} data-image-kind={imageKind}>
      <button
        aria-label="Close photo"
        className="scrim"
        onClick={close}
        type="button"
      />

      <div className="panel">
        <header>
          <span className="counter t-xs">
            {isMobile ? `${index + 1} / ${count}` : `${index + 1} of ${count}`}
          </span>

          {/* Desktop keeps everything on one line; mobile gives the extras
              their own row, always above the photo. */}
          {isMobile ? null : headerExtra ? (
            <div className="head-extra">{headerExtra}</div>
          ) : null}

          <div className="head-actions">
            {isMobile ? null : action}

            <button
              aria-label="Close"
              className="round"
              onClick={close}
              type="button"
            >
              <Icon misc name="misc-cancel" size={12} />
            </button>
          </div>
        </header>

        {isMobile && (headerExtra || action) ? (
          <div className="accessory-row">
            {headerExtra}
            {action}
          </div>
        ) : null}

        <div className="stage">
          <Swiper
            creativeEffect={{
              prev: {
                shadow: true,
                translate: ["-120%", 0, -450],
              },
              next: {
                shadow: true,
                translate: ["120%", 0, -450],
              },
            }}
            effect="creative"
            grabCursor
            initialSlide={index}
            loop={count > 1}
            modules={zoomable ? [EffectCreative, Zoom] : [EffectCreative]}
            onSlideChange={(instance) => {
              if (closed.current || instance.destroyed) {
                return;
              }

              onIndexChange(instance.realIndex);
            }}
            onSwiper={setSwiper}
            speed={SLIDE_MS}
            zoom={zoomable ? { maxRatio: 3 } : false}
          >
            {items.map((item) => (
              <SwiperSlide key={item.id}>
                {zoomable ? (
                  <div className="swiper-zoom-container">
                    <img alt="" src={item.imageUri} />
                  </div>
                ) : (
                  <img alt="" src={item.imageUri} />
                )}
              </SwiperSlide>
            ))}
          </Swiper>

          {count > 1 && !isMobile ? (
            <>
              <button
                aria-label="Previous photo"
                className="arrow left"
                onClick={() => go(-1)}
                type="button"
              >
                <Icon name="misc-chevron-left" size={12} />
              </button>

              <button
                aria-label="Next photo"
                className="arrow right"
                onClick={() => go(1)}
                type="button"
              >
                <Icon name="misc-chevron-right" size={12} />
              </button>
            </>
          ) : null}
        </div>

        {isMobile && count > 1 && count <= MAX_DOTS ? (
          <div className="dots">
            {items.map((item, position) => (
              <button
                aria-label={`Photo ${position + 1}`}
                className={position === index ? "dot on" : "dot"}
                key={item.id}
                onClick={() => show(position)}
                type="button"
              />
            ))}
          </div>
        ) : null}

        {!isMobile && count > 1 ? (
          <div className="rail no-scrollbar" ref={railRef}>
            {items.map((item, position) => (
              <button
                aria-label={`Photo ${position + 1}`}
                className={position === index ? "thumb on" : "thumb"}
                key={item.id}
                onClick={() => show(position)}
                style={{ backgroundImage: `url(${item.imageUri})` }}
                type="button"
              />
            ))}
          </div>
        ) : null}
      </div>
    </Styles>,
    document.body
  );
}

// Styles — the viewer paints its own dark surface in both themes (design
// 13b/13f: "same surface both themes"), so nothing here reads from the app's
// light palette.
const Styles = styled.div`
  position: fixed;
  inset: 0;
  /* Over the app's sheets and drawers (booking's BottomSheet sits at 1000,
     the profile album overlay at 1050), under the profile's delete
     confirmation (1100). */
  z-index: 1060;
  display: flex;
  align-items: center;
  justify-content: center;

  .scrim {
    position: absolute;
    inset: 0;
    border: none;
    background: rgba(0, 0, 0, 0.85);
    cursor: pointer;
  }

  /* Fixed to the viewport, not to the photo: a portrait shot and a wide one
     have to open the same box, or the viewer resizes under the cursor every
     time you press next. */
  .panel {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: min(1040px, calc(100vw - 48px));
    height: min(860px, calc(100dvh - 48px));
    padding: 20px;
    border-radius: 24px;
    /* Black end to end — the same surface mobile has. The hairline keeps
       the panel's edge readable on a dark page. */
    background: #000;
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #fff;
  }

  header {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .counter {
    flex-shrink: 0;
    font-weight: 600;
  }

  /* Pushes the actions right whether or not an extra is in this row. */
  .head-extra,
  .head-actions {
    margin-left: auto;
  }

  .head-extra {
    min-width: 0;
    display: flex;
    align-items: center;
  }

  .head-actions {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .round {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.2);
    }
  }

  .stage {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  .swiper,
  .swiper-slide {
    height: 100%;
  }

  .swiper-slide {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* The photo fits the box it's given — the box never fits the photo. Sized
     by max-* rather than 100%, so the element ends where the picture ends
     and the corners round the PHOTO instead of a letterboxed frame. */
  .swiper-slide img {
    max-width: 100%;
    max-height: 100%;
    border-radius: 8px;
    object-fit: contain;
    user-select: none;
    -webkit-user-drag: none;
  }

  .arrow {
    position: absolute;
    /* Swiper stacks its slides (the creative effect gives the active one a
       z-index); without this the arrows sit UNDER a large photo — invisible,
       and swallowing the click that should have moved the album. */
    z-index: 2;
    top: 50%;
    transform: translateY(-50%);
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(4px);
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;

    &:disabled {
      opacity: 0.3;
      cursor: default;
    }

    &.left {
      left: 12px;
    }

    &.right {
      right: 12px;
    }
  }

  .rail {
    /* Taller than the thumbs on purpose: the scroll area used to be exactly
       56px, so the moment the rail overflowed and a scrollbar claimed a few
       pixels the thumbs were clipped top and bottom. */
    height: 72px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    /* "safe" so a rail longer than the panel doesn't clip its own left end —
       plain centering makes the overflow unreachable. */
    justify-content: safe center;
    gap: 8px;
    overflow-x: auto;
    overflow-y: hidden;

    .thumb {
      box-sizing: border-box;
      width: 56px;
      height: 56px;
      flex-shrink: 0;
      border: 2px solid transparent;
      border-radius: 8px;
      background-color: rgba(255, 255, 255, 0.08);
      background-size: cover;
      background-position: center;
      /* Not border-box (the default): with a transparent border the photo
         paints UNDER it, so an inactive thumb showed 56px of image where
         the active one shows 52px — bigger, clipped at the edges. */
      background-clip: padding-box;
      cursor: pointer;
      opacity: 0.55;
      transition:
        transform 200ms ease-out,
        opacity 200ms;

      &:hover {
        opacity: 0.85;
      }

      /* Slightly smaller than its neighbours, so the current photo reads
         even before you notice the gold edge. */
      &.on {
        border-color: var(--brand500);
        opacity: 1;
        transform: scale(0.88);
      }
    }
  }

  .dots {
    display: flex;
    justify-content: center;
    gap: 6px;

    .dot {
      width: 6px;
      height: 6px;
      padding: 0;
      border: none;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.3);
      cursor: pointer;
      transition:
        background 200ms,
        transform 200ms;

      &.on {
        background: #fff;
        transform: scale(1.3);
      }
    }
  }

  /* Mobile (13f): the viewer IS the screen, extras pinned above the photo. */
  @media (max-width: 1023px) {
    .panel {
      width: 100vw;
      max-height: none;
      height: 100dvh;
      padding: calc(16px + env(safe-area-inset-top)) 16px
        calc(16px + env(safe-area-inset-bottom));
      border-radius: 0;
      border: none;
    }

    .accessory-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .stage {
      margin-inline: -16px;
    }

    /* 13f: the photo spans the screen and keeps its ratio — black above and
       below it, never a cropped or inset frame. */
    .swiper-slide img {
      width: 100%;
      border-radius: 0;
    }
  }
`;
