import { useEffect, useRef, useState } from "react";
import type {
  ChangeEvent,
  FocusEventHandler,
  SelectHTMLAttributes,
} from "react";

import Dropdown from "./Dropdown";
import FieldError from "./FieldError";

export interface SelectOption {
  defaultValue?: string;
  /**
   * A softer line under the label, searched as well: what tells two alike
   * apart, as an email under a name. Only the app's list shows it.
   */
  description?: string;
  label: string;
  selected?: boolean;
  value: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  defaultValue?: string;
  /** What is wrong with the choice, under the select as a text input's. */
  error?: string;
  options?: SelectOption[];
  placeholder?: string;
  readOnly?: boolean;
  /**
   * The list opens with its search whatever its length, and on a touch
   * screen too: a roster of people, where one is found by typing and names
   * alike read apart by their description.
   */
  searchable?: boolean;
  /**
   * "standard" is the compact select of a toolbar ("Sorted by", "Currency"):
   * its choice underlined with a chevron, as wide as what it reads.
   */
  variant?: "outlined" | "standard";
}

/** From this many options the app's list opens with a search over it. */
const SEARCH_FROM = 8;

/**
 * On a touch screen, from this many options the device's own picker is a
 * long scroll: the app's list with its search instead.
 */
const TOUCH_SEARCH_FROM = 20;

/** A phone or a tablet, where the device's own picker is the quickest. */
const touchScreen = (): boolean => {
  try {
    return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  } catch {
    return false;
  }
};

/**
 * One option out of a list known up front. On a computer it opens the app's
 * own list, the same everywhere, with a search over it once the list is
 * long or `searchable`; on a touch screen a short list opens the device's
 * own picker. A choice that searches the server or takes free text is an
 * Autocomplete instead. Several at once stay the native select.
 */
export default function Select({ error, searchable, ...props }: SelectProps) {
  const count = props.options?.length ?? 0;

  const field =
    props.multiple ||
    (!searchable && count < TOUCH_SEARCH_FROM && touchScreen()) ? (
      <NativeSelect {...props} />
    ) : (
      <ListSelect
        {...props}
        search={Boolean(searchable) || count >= SEARCH_FROM}
      />
    );

  // Under the select, as a text input's: the select has no box of its own
  // to hold it.
  return error ? (
    <>
      {field}
      <FieldError>{error}</FieldError>
    </>
  ) : (
    field
  );
}

function NativeSelect({
  className,
  options,
  placeholder,
  variant,
  defaultValue = "",
  readOnly,
  style,
  ...rest
}: SelectProps) {
  return (
    <select
      className={[
        "ui-select",
        variant === "standard" ? "standard" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      // Given a value, it is controlled: a default as well makes React warn.
      defaultValue={rest.value === undefined ? defaultValue : undefined}
      style={{ ...style, pointerEvents: readOnly ? "none" : "all" }}
      {...rest}
    >
      {placeholder && (
        <option disabled value="">
          {placeholder}
        </option>
      )}

      {options?.map((option, i) => (
        <option key={i} selected={option.selected} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

/**
 * A select as the app's own list: the select's box (its classes and look),
 * the choice or the placeholder, and the list under it, with a search that
 * narrows by name when `search` (Enter picks the first match, the arrows
 * move), else typing jumps to an option. It takes a select's props and
 * answers `onChange` with the event shape its hosts read
 * (`event.target.value`), so swapping it in changes no host. Controlled by
 * `value`, or by the options' `selected` flags, or on its own from
 * `defaultValue`. A `name` posts its value with the form, and `required`
 * keeps the form from sending it empty, as a select does.
 */
function ListSelect({
  "aria-describedby": describedBy,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  className,
  defaultValue = "",
  disabled,
  id,
  name,
  onBlur,
  onChange,
  onFocus,
  options = [],
  placeholder,
  readOnly,
  required,
  search,
  style,
  value,
  variant,
}: SelectProps & { search: boolean }) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const flagged = options.find((option) => option.selected)?.value;
  const [own, setOwn] = useState(flagged ?? defaultValue);
  // The host moved its flagged option (a reset): follow it.
  useEffect(() => {
    if (flagged !== undefined) {
      setOwn(flagged);
    }
  }, [flagged]);
  const current = value === undefined ? own : String(value ?? "");
  const chosen = options.find((option) => option.value === current);
  const named = ariaLabel ?? placeholder;

  const pick = (next: string) => {
    setOwn(next);
    onChange?.({
      currentTarget: { name, value: next },
      target: { name, value: next },
    } as unknown as ChangeEvent<HTMLSelectElement>);
  };

  return (
    <>
      <button
        aria-describedby={describedBy}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={labelledBy ? undefined : named}
        aria-labelledby={labelledBy}
        className={[
          "ui-select",
          "list-select",
          variant === "standard" ? "standard" : "",
          chosen ? "" : "unanswered",
          readOnly ? "read-only" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        disabled={disabled}
        id={id}
        onBlur={onBlur as unknown as FocusEventHandler<HTMLButtonElement>}
        onClick={() => setOpen((shown) => !shown)}
        onFocus={onFocus as unknown as FocusEventHandler<HTMLButtonElement>}
        ref={anchorRef}
        style={style}
        type="button"
      >
        <span className="list-select-text">
          {chosen?.label ?? placeholder ?? ""}
        </span>
      </button>
      {/* What a form posts, and what keeps it from posting the choice empty. */}
      {name || required ? (
        <input
          aria-hidden
          className="list-select-value"
          name={name}
          onChange={() => undefined}
          required={required}
          tabIndex={-1}
          value={current}
        />
      ) : null}

      <Dropdown
        // A toolbar's compact select at the content's right edge keeps its
        // list inside the content.
        alignEnd={variant === "standard"}
        anchorEl={anchorRef}
        onSelect={(next) => {
          setOpen(false);

          if (typeof next === "string") {
            pick(next);
          }

          anchorRef.current?.focus();
        }}
        options={options.map((option) => ({
          description: option.description,
          label: option.label,
          value: option.value,
        }))}
        search={
          search
            ? named
              ? `Search ${named.toLowerCase()}`
              : "Search"
            : undefined
        }
        // The chosen option is checked, an empty one too ("Any advisor").
        selectedOptions={chosen ? [chosen.value] : []}
        setVisible={setOpen}
        showChecks
        typeAhead={!search}
        visible={open}
      />
    </>
  );
}
