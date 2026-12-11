import { useEffect, useRef, useState } from "react";
import type { PointerEvent, RefObject } from "react";

import { liftRow } from "./lift-row";
import type { LiftedRow } from "./lift-row";

/** The order with one row at another place. */
export const placed = <Id extends string>(
  from: readonly Id[],
  id: Id,
  index: number
): Id[] => {
  const rest = from.filter((each) => each !== id);
  rest.splice(Math.max(0, Math.min(index, rest.length)), 0, id);

  return rest;
};

/**
 * A list's rows dragged into a new order where they stand, as the Columns
 * menu's: a copy of the row in hand follows the pointer (`liftRow`) while
 * the row itself shows as the empty place it will drop into (`heldId`, for
 * the host to draw), the others make room (the list slides them with
 * `useFlip`), and dropped, the copy settles into the place and `onMove`
 * takes the new order once. Each row carries `data-row`; the one in hand
 * drops its `data-flip`, so the slides leave it alone. The list's first row
 * starts at the list's top. `pad` gives the copy room around a row drawn
 * tight to its content (`liftRow`).
 */
export function useDragOrder<Id extends string>(
  listRef: RefObject<HTMLElement | null>,
  settled: readonly Id[],
  onMove: (order: Id[]) => void,
  { pad }: { pad?: number } = {}
) {
  // The order while a row is in hand: the list's, until the drop.
  const [draft, setDraft] = useState<Id[] | null>(null);
  const order = draft ?? settled;
  const orderRef = useRef(order);
  orderRef.current = order;

  // The row in hand: which, where on it the pointer took it, where the
  // pointer is now, and how far apart the rows' slots are.
  const grab = useRef<{
    id: Id;
    offset: number;
    slot: number;
    y: number;
  } | null>(null);

  // Its window listeners, so leaving mid-drag lets go of them.
  const release = useRef<(() => void) | null>(null);
  // The copy of the row in hand that follows the pointer.
  const lifted = useRef<LiftedRow | null>(null);

  const rowOf = (id: Id) =>
    listRef.current?.querySelector<HTMLElement>(`[data-row="${id}"]`);

  /** The row in hand's copy, drawn under the pointer. */
  const follow = () => {
    const hand = grab.current;

    if (hand) {
      lifted.current?.follow(hand.y - hand.offset);
    }
  };

  useEffect(
    () => () => {
      release.current?.();
      lifted.current?.land(null);
    },
    []
  );

  // The pointer is followed on the window, not on the row: React moves the
  // row's own node when it goes down the list, and a node taken out of the
  // page loses the pointer it had captured.
  const take = (id: Id, event: PointerEvent<HTMLElement>) => {
    const row = rowOf(id);
    const list = listRef.current;

    // A row's own buttons (its eye) keep their clicks.
    if (
      event.button !== 0 ||
      !row ||
      !list ||
      (event.target as HTMLElement).closest("button")
    ) {
      return;
    }

    event.preventDefault();
    const rows = list.querySelectorAll<HTMLElement>("[data-row]");
    const first = rows[0]?.getBoundingClientRect().top;
    const second = rows[1]?.getBoundingClientRect().top;
    grab.current = {
      id,
      offset: event.clientY - row.getBoundingClientRect().top,
      slot:
        first === undefined || second === undefined
          ? row.offsetHeight
          : second - first,
      y: event.clientY,
    };
    const before = [...settled];
    lifted.current = liftRow(
      row,
      () => listRef.current?.getBoundingClientRect() ?? null,
      { pad }
    );
    setDraft(before);

    const move = (next: globalThis.PointerEvent) => {
      const hand = grab.current;
      const box = listRef.current;

      if (!(hand && box)) {
        return;
      }

      hand.y = next.clientY;
      // The slot the row's top is nearest to.
      const top = box.getBoundingClientRect().top;
      const want = Math.round((hand.y - hand.offset - top) / hand.slot);
      const now = orderRef.current;
      const moved = placed(now, hand.id, want);

      if (moved.some((each, at) => each !== now[at])) {
        orderRef.current = moved;
        setDraft(moved);
      }

      follow();
    };

    const drop = () => {
      release.current?.();
      const hand = grab.current;
      grab.current = null;
      const next = orderRef.current;
      setDraft(null);

      if (next.some((each, at) => each !== before[at])) {
        onMove([...next]);
      }

      // Once the list shows its new order, the copy settles into the
      // row's place and goes.
      const copy = lifted.current;
      lifted.current = null;
      requestAnimationFrame(() =>
        copy?.land(hand ? (rowOf(hand.id) ?? null) : null)
      );
    };

    release.current = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      release.current = null;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
  };

  /** One place up (-1) or down (1), from the keyboard. */
  const moveBy = (id: Id, step: -1 | 1) => {
    const index = settled.indexOf(id);

    if (index !== -1) {
      onMove(placed(settled, id, index + step));
    }
  };

  return {
    heldId: draft ? grab.current?.id : undefined,
    moveBy,
    order,
    take,
  };
}
