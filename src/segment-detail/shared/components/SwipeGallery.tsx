import { useRef, useState } from "react";
import type { ReactNode } from "react";
import styled from "styled-components";

/** Commit the page turn past this; anything less springs back. */
const SWIPE_COMMIT_PX = 60;

/** Dragging past either end moves at a third — the classic edge rubber. */
const EDGE_RESISTANCE = 3;

/** Movement below this stays undecided — could still be a vertical scroll. */
const INTENT_PX = 8;

interface Props {
  activeIndex: number;
  length: number;
  onChange: (index: number) => void;
  renderSlide: (index: number) => ReactNode;
}

/**
 * The banners' swipeable image track: the current slide FOLLOWS the finger,
 * its neighbour coming in beside it, and on release both settle — forward on
 * a committed swipe, back on an abandoned one. Purely the image layer:
 * arrows, dots and everything else stay with the host, which keeps driving
 * `activeIndex` the same way it always did (arrow clicks jump with no
 * animation, exactly as before).
 *
 * Only the active slide and its immediate neighbours render, so a 30-image
 * banner never mounts 30 <img>s — and the neighbours preload as a bonus.
 */
export default function SwipeGallery({
  activeIndex,
  length,
  onChange,
  renderSlide,
}: Props) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const horizontal = useRef(false);
  const [drag, setDrag] = useState(0);
  const [settling, setSettling] = useState(false);

  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    start.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
    horizontal.current = false;
    setSettling(false);
  };

  const onTouchMove = (event: React.TouchEvent) => {
    const from = start.current;
    const touch = event.touches[0];

    if (!(from && touch)) {
      return;
    }

    const dx = touch.clientX - from.x;
    const dy = touch.clientY - from.y;

    if (!horizontal.current) {
      // A vertical start is a scroll — let go of the whole gesture.
      if (Math.abs(dx) < INTENT_PX && Math.abs(dy) < INTENT_PX) {
        return;
      }

      if (Math.abs(dy) > Math.abs(dx)) {
        start.current = null;

        return;
      }

      horizontal.current = true;
    }

    const atStart = activeIndex === 0 && dx > 0;
    const atEnd = activeIndex === length - 1 && dx < 0;
    setDrag(atStart || atEnd ? dx / EDGE_RESISTANCE : dx);
  };

  const onTouchEnd = () => {
    if (!(start.current && horizontal.current)) {
      start.current = null;

      return;
    }

    start.current = null;

    if (drag < -SWIPE_COMMIT_PX && activeIndex < length - 1) {
      onChange(activeIndex + 1);
    } else if (drag > SWIPE_COMMIT_PX && activeIndex > 0) {
      onChange(activeIndex - 1);
    }

    // Same render as the index change: the track animates from where the
    // finger left it to the new resting offsets.
    setSettling(true);
    setDrag(0);
  };

  const neighbours = [activeIndex - 1, activeIndex, activeIndex + 1].filter(
    (index) => index >= 0 && index < length
  );

  return (
    <Styles
      className={settling ? "settling" : undefined}
      onTouchEnd={onTouchEnd}
      onTouchMove={onTouchMove}
      onTouchStart={onTouchStart}
    >
      {neighbours.map((index) => (
        <div
          className="slide"
          key={index}
          onTransitionEnd={() => setSettling(false)}
          style={{
            transform: `translateX(calc(${(index - activeIndex) * 100}% + ${drag}px))`,
          }}
        >
          {renderSlide(index)}
        </div>
      ))}
    </Styles>
  );
}

// Styles
const Styles = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  /* The browser keeps vertical scrolling; horizontal belongs to the track. */
  touch-action: pan-y;

  .slide {
    position: absolute;
    inset: 0;
  }

  /* Transitions only while settling after a release — during the drag the
     track rides the finger raw, and arrow-driven jumps stay instant. */
  &.settling .slide {
    transition: transform 280ms ease;
  }
`;
