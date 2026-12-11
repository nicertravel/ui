import dayjs from "dayjs";
import { useId, useRef, useState } from "react";
import type {
  CSSProperties,
  Dispatch,
  InputHTMLAttributes,
  SetStateAction,
} from "react";

import { formatDate } from "../utils/dates";
import FieldError from "./FieldError";
import Icon from "./Icon";
import { TooltipBubble } from "./Tooltip";

export interface DateInputV2Props extends InputHTMLAttributes<HTMLInputElement> {
  /** What is wrong with the date, under the field as a text input's. */
  error?: string;
  label?: string;
  /**
   * The latest and earliest days a typed date may be (YYYY-MM-DD), as the
   * calendar's own bounds: a whole day outside them isn't handed on, and
   * a bubble under the field says which days are while it has the cursor.
   * A host that words its own range error leaves them out.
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
  /**
   * After the date while the field isn't being typed in, as a car's pick-up
   * time: "12-18-2026 · 10:30 AM". Typing takes the date alone.
   */
  suffix?: string;
}

/** The format a typed date takes, shown in the field while it has the cursor. */
const FORMAT = "MM-DD-YYYY";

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

/** Where the format sits: over the field's text, in the field's own type. */
const formatBox = (input: HTMLInputElement): CSSProperties => {
  const style = window.getComputedStyle(input);

  return {
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    height: input.offsetHeight,
    left: input.offsetLeft,
    letterSpacing: style.letterSpacing,
    paddingLeft: style.paddingLeft,
    top: input.offsetTop,
  };
};

export const DateInputV2 = ({
  error,
  label,
  maxDate,
  minDate,
  onType,
  placeholder = "Select date",
  setCalendarVisible,
  suffix,
  ...rest
}: DateInputV2Props) => {
  const generatedId = useId();
  const inputId = rest.id ?? generatedId;
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  // What is being typed; null shows the stored day.
  const [typed, setTyped] = useState<string | null>(null);
  // A whole day typed outside the bounds: not handed on, and said.
  const [outOfRange, setOutOfRange] = useState(false);
  // Set while the field has the cursor: where its format shows.
  const [box, setBox] = useState<CSSProperties | null>(null);
  const stored = isEmpty(rest.value) ? "" : formatDate(rest.value as string);

  const text =
    typed ?? (stored && suffix && !box ? `${stored} · ${suffix}` : stored);

  // The rest of the format after what is typed: 12-DD-YYYY.
  const remaining = box ? FORMAT.slice(text.length) : "";

  return (
    <div className="ui-date-input">
      {onType ? (
        <input
          aria-describedby={
            outOfRange || error ? errorId : rest["aria-describedby"]
          }
          aria-invalid={outOfRange || Boolean(error) || undefined}
          autoComplete="off"
          disabled={rest.disabled}
          id={inputId}
          inputMode="numeric"
          onBlur={(event) => {
            // A date half typed, or out of range, leaves with the cursor:
            // the field shows the stored day again.
            setTyped(null);
            setOutOfRange(false);
            setBox(null);
            rest.onBlur?.(event);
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
          onFocus={(event) => {
            setBox(formatBox(event.currentTarget));
            rest.onFocus?.(event);
          }}
          // At rest the field's name; with the cursor, its format instead.
          placeholder={box ? "" : placeholder}
          ref={inputRef}
          required={rest.required}
          type="text"
          value={text}
        />
      ) : (
        <input
          aria-describedby={error ? errorId : rest["aria-describedby"]}
          aria-invalid={error ? true : undefined}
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
          placeholder={placeholder}
          required={rest.required}
          type="text"
          value={stored && suffix ? `${stored} · ${suffix}` : stored}
        />
      )}

      {box && remaining ? (
        <span aria-hidden className="format" style={box}>
          <span>{text}</span>
          {remaining}
        </span>
      ) : null}

      {label && <label htmlFor={inputId}>{label}</label>}

      <button
        aria-label={label ? `Choose ${label.toLowerCase()}` : "Choose date"}
        disabled={rest.disabled}
        onClick={() => setCalendarVisible(true)}
        type="button"
      >
        <Icon name="calendar" size={16} />
      </button>

      {/* While typing, a bubble: a line under the field would push a search
          bar's row taller. The host's own error stays under the field. */}
      {outOfRange && box ? (
        <TooltipBubble
          anchor={inputRef}
          className="error"
          label={
            <FieldError id={errorId}>{rangeError(minDate, maxDate)}</FieldError>
          }
        />
      ) : error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : null}
    </div>
  );
};
