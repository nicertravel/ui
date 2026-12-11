import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { createPortal } from "react-dom";

import { findTypeAheadMatch, TYPE_AHEAD_RESET_MS } from "../utils/type-ahead";
import Check from "./Check";
import Icon from "./Icon";

const MIN_LIST_WIDTH = 320;

/** Room a list keeps from the screen's edge. */
const SCREEN_MARGIN = 8;

/** The least a list shrinks to near the screen's edge. */
const MIN_LIST_HEIGHT = 160;

/** How much more room the other side needs before an open list moves. */
const FLIP_MARGIN = 40;

/**
 * A modal or a drawer (`DetailDrawer`): a form, its fields over the one that
 * opens a list, so the list opens under it.
 */
const FORM_PANEL = ".ui-modal, #segment-detail";

/**
 * Scrolls the first box around the anchor that scrolls, by up to `wanted`
 * and never past the anchor's top, to make room under the anchor for its
 * list. How much it scrolls.
 */
const scrollForRoom = (
  rect: DOMRect,
  clippers: readonly HTMLElement[],
  wanted: number
): number => {
  const box = clippers.find((clipper) => {
    const { overflowY } = getComputedStyle(clipper);

    return (
      (overflowY === "auto" || overflowY === "scroll") &&
      clipper.scrollHeight > clipper.clientHeight
    );
  });

  if (!box) {
    return 0;
  }

  const spare = box.scrollHeight - box.clientHeight - box.scrollTop;
  const headroom = rect.top - box.getBoundingClientRect().top - SCREEN_MARGIN;
  const by = Math.floor(Math.min(wanted, spare, headroom));

  if (by <= 0) {
    return 0;
  }

  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  box.scrollBy({ behavior: still ? "auto" : "smooth", top: by });

  return by;
};

/**
 * The list comes out of its anchor, opening or moving to its other side: a
 * short fade and slide from the anchor's edge, so a list that changes side
 * while the page scrolls doesn't jump there. Still for reduced motion.
 */
const arrive = (list: HTMLElement, over: boolean) => {
  if (
    typeof list.animate !== "function" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  list.animate(
    [
      { opacity: 0, transform: `translateY(${over ? 6 : -6}px)` },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 200, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
  );
};

/**
 * Whether the anchor still shows: at least half its height inside the
 * screen and inside every box that clips it, and its middle not under
 * something else (a sticky header it scrolled beneath).
 */
const anchorInSight = (
  anchor: HTMLElement,
  rect: DOMRect,
  clippers: readonly HTMLElement[],
  list: HTMLElement
): boolean => {
  let top = Math.max(rect.top, 0);
  let bottom = Math.min(rect.bottom, window.innerHeight);
  let left = Math.max(rect.left, 0);
  let right = Math.min(rect.right, window.innerWidth);

  for (const box of clippers) {
    const clip = box.getBoundingClientRect();
    top = Math.max(top, clip.top);
    bottom = Math.min(bottom, clip.bottom);
    left = Math.max(left, clip.left);
    right = Math.min(right, clip.right);
  }

  if (bottom - top < rect.height / 2 || right <= left) {
    return false;
  }

  const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);

  return !hit || anchor.contains(hit) || list.contains(hit);
};

/** Text as a search compares it: no case, no accents ("Jesús" is "jesus"). */
const folded = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036F]/g, "")
    .toLowerCase();

export interface DropdownOption<T> {
  /** A second, softer line under the label: what tells two alike apart. */
  description?: string;
  endDecorator?: React.ReactNode;
  label: string;
  /**
   * The heading this option sits under. A heading prints wherever the
   * section changes, so options arrive already grouped.
   */
  section?: string;
  startDecorator?: React.ReactNode;
  value?: T;
}

export interface DropdownProps<T> {
  /**
   * An anchor narrower than its list, on the right half of the screen, gets
   * the list under it ending where it ends instead of starting where it
   * starts: a toolbar's select at the content's right edge keeps its list
   * inside the content.
   */
  alignEnd?: boolean;
  anchorEl?: React.RefObject<HTMLElement | null>;
  onSelect?: (value?: T) => void;
  options: DropdownOption<T>[];
  /**
   * A field over the options, this its placeholder, that narrows them as
   * you type, by the label or the line under it; the arrows move and Enter
   * picks the first match. For a long list opened from a button.
   */
  search?: string;
  selectedOptions?: T[];
  setVisible: (state: boolean) => void;
  /**
   * Every option shows its box, empty until it is the chosen one, so the
   * rows line up and the choice reads as one of them. For a list of
   * choices opened from a button.
   */
  showChecks?: boolean;
  /**
   * The keyboard picks, as in a native select: typing jumps to the first
   * option that starts with it, the arrows move, Enter picks and Escape
   * closes. For a list opened from a button — under a text input the typing
   * belongs to the input.
   */
  typeAhead?: boolean;
  visible: boolean;
}

export default function Dropdown<T>({
  alignEnd,
  options,
  visible,
  setVisible,
  onSelect,
  search,
  selectedOptions,
  anchorEl,
  showChecks,
  typeAhead,
}: DropdownProps<T>) {
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  // The option the keyboard is on, and what was typed to get there.
  const [active, setActive] = useState<number | null>(null);
  const typed = useRef({ at: 0, query: "" });
  // What the search field holds; the options it leaves.
  const [query, setQuery] = useState("");
  const searchable = search !== undefined;
  const wanted = folded(query.trim());

  const shown = wanted
    ? options.filter((option) =>
        folded(`${option.label} ${option.description ?? ""}`).includes(wanted)
      )
    : options;

  useEffect(() => {
    const handleBodyClick = (e: Event) => {
      if (listRef.current?.contains(e.target as Node)) {
        return;
      }

      // Don't close when the click happens on the anchor that opened the
      // dropdown (e.g. clicking the Autocomplete input shouldn't close it
      // mid-open). The anchor owns its own visibility logic.
      if (anchorEl?.current?.contains(e.target as Node)) {
        return;
      }

      setVisible(false);
    };

    document.body.addEventListener("click", handleBodyClick);

    return () => document.body.removeEventListener("click", handleBodyClick);
  }, [anchorEl]);

  // Continuously track anchor position via rAF so the dropdown follows on
  // scroll/resize; a layout effect, so the first placement precedes paint.
  useLayoutEffect(() => {
    if (!visible || !anchorEl?.current) {
      return;
    }

    let frameId: number;
    // Which side of the anchor the list is on. A search narrowing the rows
    // never moves it; outside a form, scrolling that leaves it too little
    // room does.
    let over: boolean | undefined;
    let seen = false;
    // A modal or a drawer: its fields are over the one that opened the list.
    const inForm = Boolean(anchorEl.current.closest(FORM_PANEL));
    // The boxes that can scroll or clip the anchor out of sight (a modal's
    // body, a drawer, a table), found once: they don't change while open.
    const clippers: HTMLElement[] = [];

    for (
      let box = anchorEl.current.parentElement;
      box && box !== document.body;
      box = box.parentElement
    ) {
      const { overflowX, overflowY } = getComputedStyle(box);

      if (`${overflowX} ${overflowY}` !== "visible visible") {
        clippers.push(box);
      }
    }

    // The height its styles let it reach and its borders, read while no
    // height of its own overrides them, and again when the screen resizes
    // (its styles' height is part of the screen's) or its classes change
    // (a list that gets sections grows). Its height is never cleared to be
    // measured on every frame: the rows scrolled would go back to the top.
    let styledMax = Number.POSITIVE_INFINITY;
    let borders = 0;
    let ownMax = "";
    let measuredClasses = "";

    const measure = () => {
      const list = listRef.current;

      if (!list) {
        return;
      }

      measuredClasses = list.className;
      const scrolled = list.scrollTop;
      list.style.maxHeight = "";
      const style = getComputedStyle(list);
      styledMax =
        Number.parseFloat(style.maxHeight) || Number.POSITIVE_INFINITY;
      borders =
        Number.parseFloat(style.borderTopWidth) +
        Number.parseFloat(style.borderBottomWidth);
      list.style.maxHeight = ownMax;
      list.scrollTop = scrolled;
    };

    measure();
    window.addEventListener("resize", measure);

    const track = () => {
      if (anchorEl.current && listRef.current) {
        const r = anchorEl.current.getBoundingClientRect();
        const list = listRef.current;

        // Its anchor scrolled out of its box or under a sticky header: the
        // list closes, as a native select's does. Only once it was seen, so
        // a select clicked at its very edge still opens.
        if (anchorInSight(anchorEl.current, r, clippers, list)) {
          seen = true;
        } else if (seen) {
          setVisible(false);

          return;
        }

        // A picker narrower than its rows (the flight origin box) gets a
        // wider list, kept inside the viewport.
        const width = Math.min(
          Math.max(r.width, MIN_LIST_WIDTH),
          window.innerWidth - 32
        );

        const endAligned =
          alignEnd && r.left + r.width / 2 > window.innerWidth / 2;

        list.style.left = `${
          endAligned
            ? Math.max(16, r.right - width)
            : Math.min(r.left, window.innerWidth - 16 - width)
        }px`;
        list.style.width = `${width}px`;
        list.style.minWidth = `${width}px`;

        // As tall as its styles let it, then shortened to the room on its
        // side of the anchor, never below a few rows.
        const below = window.innerHeight - r.bottom - SCREEN_MARGIN;
        const above = r.top - SCREEN_MARGIN;

        if (list.className !== measuredClasses) {
          measure();
        }

        // Its rows' whole height, as far as its styles let it grow.
        const height = Math.min(list.scrollHeight + borders, styledMax);

        if (over === undefined) {
          // Under the anchor, unless it doesn't fit there and the screen
          // has more room over it. In a form it stays under: over it, it
          // would cover the fields above. The form scrolls its anchor up
          // for the room it can, and only a list left without even a few
          // rows' room under it goes over.
          if (inForm) {
            const made =
              height > below ? scrollForRoom(r, clippers, height - below) : 0;

            over = below + made < MIN_LIST_HEIGHT && above > below;
          } else {
            over = height > below && above > below;
          }
        } else if (!inForm && (over ? height > above : height > below)) {
          // Scrolled until its side is too small: it moves to the other
          // side once that one has clearly more room.
          const [here, there] = over ? [above, below] : [below, above];

          if (there > here + FLIP_MARGIN) {
            over = !over;
          }
        }

        const room = over ? above : below;
        const max = height > room ? `${Math.max(room, MIN_LIST_HEIGHT)}px` : "";

        // Set only when it changes, so the rows keep where they're scrolled.
        if (max !== ownMax) {
          ownMax = max;
          list.style.maxHeight = max;
        }

        // Over it, its bottom on the anchor's top: a search narrowing the
        // rows shortens it upward and the search, last, stays in place.
        const side = over ? "over" : "under";

        if (list.dataset.side !== side) {
          list.dataset.side = side;
          arrive(list, over);
        }

        list.style.top = `${over ? r.top - list.offsetHeight : r.bottom}px`;
      }

      frameId = requestAnimationFrame(track);
    };

    // Placed before the first paint, so it never shows where it isn't.
    track();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", measure);
    };
  }, [alignEnd, visible, anchorEl, setVisible]);

  useEffect(() => {
    if (!(visible && (typeAhead || searchable))) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (event.key === "Escape") {
        setVisible(false);

        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();

        if (shown.length === 0) {
          return;
        }

        const step = event.key === "ArrowDown" ? 1 : -1;
        // From nothing, down is the first option and up the last; both wrap.
        const from = active ?? (step > 0 ? -1 : shown.length);
        setActive((from + step + shown.length) % shown.length);

        return;
      }

      if (event.key === "Enter") {
        // Picks instead of submitting the form the field sits in.
        if (active !== null && shown[active]) {
          event.preventDefault();
          onSelect?.(shown[active]?.value);
        }

        return;
      }

      // With a search field, what is typed goes into it.
      if (searchable || event.key.length !== 1) {
        return;
      }

      const now = Date.now();

      const query =
        now - typed.current.at > TYPE_AHEAD_RESET_MS
          ? event.key
          : typed.current.query + event.key;

      // A lone space still presses the focused button.
      if (!query.trim()) {
        return;
      }

      event.preventDefault();
      typed.current = { at: now, query };

      const match = findTypeAheadMatch(
        options.map((option) => option.label),
        query,
        active
      );

      if (match !== null) {
        setActive(match);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    active,
    onSelect,
    options,
    searchable,
    setVisible,
    shown,
    typeAhead,
    visible,
  ]);

  // Closed, the next opening starts afresh; open, the cursor is in the
  // search field.
  useEffect(() => {
    if (!visible) {
      typed.current = { at: 0, query: "" };
      setQuery("");
    } else if (searchable) {
      const frame = requestAnimationFrame(() => searchRef.current?.focus());

      return () => {
        cancelAnimationFrame(frame);
        setActive(null);
      };
    }

    return () => setActive(null);
  }, [searchable, visible]);

  // Opened, the chosen option shows in the middle of the list, as a native
  // select opens on it: a country far down a long list is in view. After
  // the frame that places the list, so its height is the one it opened at.
  useEffect(() => {
    if (!visible) {
      return undefined;
    }

    const chosen = options.findIndex(
      (option) =>
        option.value !== undefined &&
        Boolean(selectedOptions?.includes(option.value))
    );

    if (chosen === -1) {
      return undefined;
    }

    const frame = requestAnimationFrame(() => {
      const list = listRef.current;

      const row = list?.querySelector<HTMLElement>(
        `[data-option-index="${chosen}"]`
      );

      if (list && row) {
        list.scrollTop =
          row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [visible]);

  // The option the keyboard landed on scrolls into the list's view.
  useEffect(() => {
    if (active !== null) {
      listRef.current
        ?.querySelector(`[data-option-index="${active}"]`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [active]);

  if (!visible) {
    return null;
  }

  const sectioned = options.some((option) => option.section);

  const list = (
    <ul
      className={[
        "ui-dropdown",
        sectioned ? "sectioned" : "",
        searchable ? "searchable" : "",
        showChecks ? "choices" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      ref={listRef}
      style={anchorEl ? { position: "fixed", zIndex: 1100 } : undefined}
    >
      {searchable ? (
        <li className="search" role="presentation">
          <Icon name="search" size={12} />
          <input
            aria-label={search}
            onChange={(event) => {
              setQuery(event.target.value);
              // The first match is the one Enter picks.
              setActive(event.target.value.trim() ? 0 : null);
            }}
            placeholder={search}
            ref={searchRef}
            value={query}
          />
        </li>
      ) : null}
      {searchable && shown.length === 0 ? (
        <li className="empty" role="presentation">
          No matches
        </li>
      ) : null}
      {shown.map((option, i) => (
        <Fragment key={i}>
          {option.section && option.section !== shown[i - 1]?.section ? (
            <li className="section" role="presentation">
              {option.section}
            </li>
          ) : null}
          <Option
            active={i === active}
            // An empty value is a choice too ("Any advisor"): checked when chosen.
            checked={
              option.value !== undefined &&
              Boolean(selectedOptions?.includes(option.value))
            }
            index={i}
            showCheck={showChecks}
            onClick={() => onSelect?.(option.value)}
            option={option}
          />
        </Fragment>
      ))}
    </ul>
  );

  if (anchorEl) {
    return createPortal(list, document.body);
  }

  return list;
}

interface OptionsProps<T> {
  /** The keyboard is on it (`typeAhead`). */
  active?: boolean;
  checked?: boolean;
  /** Its place in the list, for the keyboard to scroll to. */
  index?: number;
  onClick?: () => void;
  option: DropdownOption<T>;
  /** Its box shows unchecked too (`showChecks`). */
  showCheck?: boolean;
}

export function Option<T>({
  active,
  checked,
  index,
  option,
  onClick,
  showCheck,
}: OptionsProps<T>) {
  function handleClick(e: MouseEvent) {
    e.stopPropagation();
    onClick?.();
  }

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- when checked this row already contains the focusable <Check> input; role="button" + tabIndex here would nest focusables and announce the row as a button.
    <li
      className={active ? "active" : undefined}
      data-option-index={index}
      onClick={handleClick}
    >
      {checked ? <Check checked readOnly /> : null}
      {/* An empty box is only the row's mark: the row is what picks. */}
      {!checked && showCheck ? (
        <Check checked={false} readOnly tabIndex={-1} />
      ) : null}
      {option.startDecorator}
      {option.description ? (
        <div className="option-text">
          <p>{option.label}</p>
          <p className="t-xxs description">{option.description}</p>
        </div>
      ) : (
        <p>{option.label}</p>
      )}
      {option.endDecorator}
    </li>
  );
}
