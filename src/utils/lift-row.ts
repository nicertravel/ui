import { snapshot } from "./snapshot";

/** How long a let-go row's copy takes to settle into its place. */
const LAND_MS = 220;

/** The app's easing, `--easeOutExpo`. */
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

/** The lifted copy's shadow, and its slight growth as it is picked up. */
const LIFTED = "0 8px 20px 0 rgba(0, 0, 0, 0.14)";
const LIFT = 1.02;

const still = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The row's copy in a card `pad` taller above and below. The copy keeps its
 * own height: what it places in pixels (a grip at its middle) stays there.
 */
const padded = (copy: HTMLElement, pad: number): HTMLElement => {
  if (pad <= 0) {
    return copy;
  }

  const card = document.createElement("div");
  Object.assign(card.style, {
    background: "var(--bgPrimary)",
    borderRadius: "8px",
    paddingBlock: `${pad}px`,
    pointerEvents: "none",
  });
  card.setAttribute("aria-hidden", "true");
  card.append(copy);

  return card;
};

export interface LiftedRow {
  /** Draws the copy with its top at `top`, kept within the list. */
  follow: (top: number) => void;
  /** Let go: the copy settles onto the row's place, then goes. */
  land: (row: HTMLElement | null) => void;
}

/**
 * A row picked up to be dragged into a new order, as Trello lifts a card: a
 * copy of it rises over the list and follows the pointer, never past the
 * list's ends, while the row itself stays in the list as the empty place it
 * will drop into (its host draws its `held` class as that place) and the
 * other rows slide to open it. Let go, the copy settles into the place.
 * `within` is the list's box, read as it moves (it may scroll). `pad` is
 * room above and below a row drawn tight to its content (the sidebar's),
 * so the copy reads as a card around it; its host draws the place as tall.
 */
export const liftRow = (
  row: HTMLElement,
  within: () => DOMRect | null,
  { pad = 0 }: { pad?: number } = {}
): LiftedRow => {
  const box = row.getBoundingClientRect();
  const copy = padded(snapshot(row), pad);
  Object.assign(copy.style, {
    boxShadow: LIFTED,
    boxSizing: "border-box",
    height: `${box.height + pad * 2}px`,
    left: `${box.left}px`,
    position: "fixed",
    scale: `${LIFT}`,
    top: `${box.top - pad}px`,
    width: `${box.width}px`,
    zIndex: "2000",
  });
  document.body.append(copy);

  if (!still()) {
    copy.animate(
      [
        { boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)", scale: 1 },
        { boxShadow: LIFTED, scale: LIFT },
      ],
      { duration: 160, easing: EASE_OUT }
    );
  }

  return {
    follow: (top) => {
      const list = within();
      const half = box.height / 2;

      const kept = list
        ? Math.min(Math.max(top, list.top - half), list.bottom - half)
        : top;

      copy.style.top = `${kept - pad}px`;
    },
    land: (target) => {
      if (!target || still()) {
        copy.remove();

        return;
      }

      const row = target.getBoundingClientRect();

      const to = {
        height: row.height + pad * 2,
        left: row.left,
        top: row.top - pad,
        width: row.width,
      };

      const from = copy.getBoundingClientRect();
      copy.style.top = `${to.top}px`;
      copy.style.left = `${to.left}px`;
      copy.style.scale = "1";
      copy.style.boxShadow = "none";

      const settle = copy.animate(
        [
          {
            boxShadow: LIFTED,
            left: `${from.left + (from.width - to.width) / 2}px`,
            scale: LIFT,
            top: `${from.top + (from.height - to.height) / 2}px`,
          },
          {
            boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)",
            left: `${to.left}px`,
            scale: 1,
            top: `${to.top}px`,
          },
        ],
        { duration: LAND_MS, easing: EASE_OUT }
      );

      settle.onfinish = () => copy.remove();
      settle.oncancel = () => copy.remove();
    },
  };
};
