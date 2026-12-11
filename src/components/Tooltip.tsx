import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { createPortal } from "react-dom";

interface TooltipProps {
  children: React.ReactNode;
  className?: string;
  /** Off: no bubble and no help cursor — a label only worth showing sometimes. */
  disabled?: boolean;
  /** Usually a line of text; a list when there is more than one thing to say. */
  label: React.ReactNode;
}

interface TooltipBubbleProps {
  /** What the bubble is about: it opens next to it, its arrow at its middle. */
  anchor: RefObject<HTMLElement | null>;
  className?: string;
  /**
   * No wider than its anchor, a longer line wrapping, and centred under it:
   * bubbles of fields side by side (every missing field of a search bar)
   * don't cover each other, each under the middle of its own field.
   */
  fit?: boolean;
  id?: string;
  label: React.ReactNode;
  /**
   * "page" for a bubble that stays open on the page while the person does
   * something else (a search's missing fields): it sits over the page but
   * under the app's navigation, drawers, modals and menus, which open over
   * it. Only for a bubble on the page itself, never in a modal or drawer.
   * By default it is above everything, as a hint.
   */
  layer?: "page";
  /** "alert" for a bubble that says something went wrong, read out at once. */
  role?: "alert" | "tooltip";
}

const MAX_WIDTH = 300;

/** Gap between the anchor and the bubble. */
const OFFSET = 8;

/** Room kept between the bubble and the viewport edges. */
const EDGE = 16;

/** The least room between the arrow and the bubble's corners. */
const ARROW_INSET = 12;

/**
 * The bubble alone, open while it is rendered: a Tooltip's, or one a field
 * opens on its own (a typed date out of range). It renders on
 * `document.body` at fixed viewport coordinates, so a scrolling rail or a
 * card with `overflow: hidden` can't clip it. It opens below the anchor,
 * left edges aligned; it moves above when there is no room below and
 * slides left to stay on screen. Its arrow points at the anchor's middle,
 * wherever the bubble slid to. Content that needs its own styles must
 * carry them (a styled element as `label`), since the bubble doesn't sit
 * inside the host's markup.
 */
export function TooltipBubble({
  anchor,
  className,
  fit,
  id,
  label,
  layer,
  role = "tooltip",
}: TooltipBubbleProps) {
  const [position, setPosition] = useState<{
    /** The arrow's distance from the bubble's left edge. */
    arrow: number;
    left: number;
    side: "above" | "below";
    top: number;
    /** The anchor's width, the bubble's widest when it fits its anchor. */
    width: number;
  }>();

  const bubbleRef = useRef<HTMLDivElement>(null);

  // Measured before paint, so the bubble never flashes at the corner; again
  // as the page resizes or scrolls (captured, so a scrolling rail moves it
  // too, not only the page).
  useLayoutEffect(() => {
    const calculatePosition = () => {
      if (!(bubbleRef.current && anchor.current)) {
        return;
      }

      const box = anchor.current.getBoundingClientRect();

      // Held to the anchor before it is measured, so its wrapped height is
      // the one placed.
      if (fit) {
        bubbleRef.current.style.maxWidth = `${box.width}px`;
      }

      const { height, width } = bubbleRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let left = fit ? box.left + (box.width - width) / 2 : box.left;

      if (left + width > viewportWidth - EDGE) {
        left = box.right - width;
      }

      left = Math.max(EDGE, Math.min(left, viewportWidth - EDGE - width));

      let top = box.bottom + OFFSET;
      let side: "above" | "below" = "below";
      const above = box.top - OFFSET - height;

      if (top + height > viewportHeight - EDGE && above >= EDGE) {
        top = above;
        side = "above";
      }

      const arrow = Math.min(
        Math.max(box.left + box.width / 2 - left, ARROW_INSET),
        width - ARROW_INSET
      );

      setPosition({ arrow, left, side, top, width: box.width });
    };

    calculatePosition();
    window.addEventListener("resize", calculatePosition);
    window.addEventListener("scroll", calculatePosition, true);

    return () => {
      window.removeEventListener("resize", calculatePosition);
      window.removeEventListener("scroll", calculatePosition, true);
    };
  }, [anchor, fit, label]);

  return createPortal(
    <div
      className={[
        "ui-tooltip-bubble",
        "t-xxs",
        layer === "page" ? "on-page" : undefined,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-side={position?.side}
      id={id}
      ref={bubbleRef}
      role={role}
      style={
        {
          "--arrow-x": `${position?.arrow ?? ARROW_INSET}px`,
          left: position?.left ?? 0,
          maxWidth:
            fit && position
              ? `${position.width}px`
              : `min(${MAX_WIDTH}px, calc(100vw - ${EDGE * 2}px))`,
          top: position?.top ?? 0,
          visibility: position ? "visible" : "hidden",
        } as React.CSSProperties
      }
    >
      {label}
    </div>,
    document.body
  );
}

/**
 * A hover label: its bubble opens while the pointer or the focus is on what
 * it wraps.
 */
export default function Tag({
  label,
  children,
  className,
  disabled = false,
  ...rest
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className={["ui-tooltip", disabled ? "disabled" : "", className]
        .filter(Boolean)
        .join(" ")}
      ref={containerRef}
      {...rest}
      // Focus opens it too, so a keyboard reaches what a mouse hovers.
      onBlur={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {visible && !disabled ? (
        <TooltipBubble anchor={containerRef} label={label} />
      ) : null}
      {children}
    </div>
  );
}
