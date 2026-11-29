import dayjs from "dayjs";
import { useId, useState } from "react";
import type { Dispatch, InputHTMLAttributes, SetStateAction } from "react";

import { formatDate } from "../utils/dates";
import Icon from "./Icon";

export interface DateInputV2Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  /**
   * The latest and earliest days a typed date may be (YYYY-MM-DD), as the
   * calendar's own bounds: a whole day outside them isn't handed on, and
   * the field says which days are. A host that words its own range error
   * leaves them out.
   */
  maxDate?: string;
  minDate?: string;
  /**
   * Typed as well as picked: the field takes MM-DD-YYYY from the keyboard,
   * its dashes added as the digits come, and hands each whole, real day on
   * as YYYY-MM-DD (null once emptied). A click puts the cursor in it; the
   * calendar opens from its button. Without it the field is the
   * calendar's alone, and a click opens it.
   */
  onType?: (value: string | null) => void;
  setCalendarVisible: Dispatch<SetStateAction<boolean>>;
}

const readable = (date: string): string => dayjs(date).format("MMM D, YYYY");

/** "Enter a date from Jan 1, 1926 to Dec 23, 2014.", or one bound alone. */
const rangeError = (minDate?: string, maxDate?: string): string =>
  `Enter a date ${[
    minDate ? `from ${readable(minDate)}` : null,
    maxDate ? `${minDate ? "to" : "up to"} ${readable(maxDate)}` : null,
  ]
    .filter(Boolean)
    .join(" ")}.`;

const isEmpty = (value: unknown): boolean =>
  value === null || value === "null" || value === "" || value === undefined;

/** "1224" → "12-24": the digits typed, with the dashes MM-DD-YYYY puts in. */
const masked = (raw: string): string => {
  const digits = raw.replace(/\D/gu, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)]
    .filter(Boolean)
    .join("-");
};

/** "12-24-2026" → "2026-12-24", or null while it isn't a whole, real day. */
export const typedDate = (text: string): string | null => {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/u.exec(text);
  if (!match) {
    return null;
  }
  const iso = `${match[3]}-${match[1]}-${match[2]}`;
  // February 30 rolls into March: a day that doesn't come back as typed
  // doesn't exist.
  return dayjs(iso).format("YYYY-MM-DD") === iso ? iso : null;
};

export const DateInputV2 = ({
  label,
  maxDate,
  minDate,
  onType,
  setCalendarVisible,
  ...rest
}: DateInputV2Props) => {
  const generatedId = useId();
  const inputId = rest.id ?? generatedId;
  // What is being typed; null shows the stored day.
  const [typed, setTyped] = useState<string | null>(null);
  // A whole day typed outside the bounds: not handed on, and said.
  const [outOfRange, setOutOfRange] = useState(false);
  const stored = isEmpty(rest.value) ? "" : formatDate(rest.value as string);

  return (
    <div className="ui-date-input">
      {onType ? (
        <input
          autoComplete="off"
          disabled={rest.disabled}
          id={inputId}
          inputMode="numeric"
          aria-invalid={outOfRange || undefined}
          onBlur={() => {
            setTyped(null);
            setOutOfRange(false);
          }}
          onChange={(event) => {
            const next = masked(event.target.value);
            setTyped(next);
            setOutOfRange(false);
            if (!next) {
              onType(null);
              return;
            }
            const day = typedDate(next);
            if (!day) {
              return;
            }
            if ((minDate && day < minDate) || (maxDate && day > maxDate)) {
              setOutOfRange(true);
              return;
            }
            onType(day);
          }}
          placeholder="MM-DD-YYYY"
          required={rest.required}
          type="text"
          value={typed ?? stored}
        />
      ) : (
        <input
          id={inputId}
          disabled={rest.disabled}
          readOnly
          onClick={() => {
            if (!rest.disabled) {
              setCalendarVisible(true);
            }
          }}
          onKeyDown={(event) => {
            if (
              !rest.disabled &&
              (event.key === "Enter" || event.key === " ")
            ) {
              event.preventDefault();
              setCalendarVisible(true);
            }
          }}
          placeholder="Select date"
          required={rest.required}
          type="text"
          value={stored}
        />
      )}

      {label && <label htmlFor={inputId}>{label}</label>}

      <button
        aria-label={label ? `Choose ${label.toLowerCase()}` : "Choose date"}
        disabled={rest.disabled}
        onClick={() => setCalendarVisible(true)}
        type="button"
      >
        <Icon name="calendar" size={16} />
      </button>

      {outOfRange ? (
        <div className="error" role="alert">
          <Icon name="alert" size={12} />
          <p className="t-xxs">{rangeError(minDate, maxDate)}</p>
        </div>
      ) : null}
    </div>
  );
};
