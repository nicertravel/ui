import { useId, useState } from "react";
import type { ChangeEvent } from "react";

import Icon from "./Icon";
import NavButton from "./NavButton";

interface NumberInputProps {
  defaultValue?: number | string;
  disabled?: boolean;
  /** What is wrong with the number, under the field as a text input's. */
  error?: string;
  id?: string;
  /**
   * Its name, read inside the empty field past the minus button and on its
   * border once it holds a number, as a text input's label.
   */
  label?: string;
  maxValue?: number;
  minValue?: number;
  name?: string;
  onChange?: (value: number | string) => void;
  /**
   * It may hold no number: it starts empty without a default, minus from
   * the least empties it, and leaving it empty keeps it so.
   */
  optional?: boolean;
  required?: boolean;
  /** What each button adds or takes away; a fraction lets decimals in. */
  step?: number;
  unit?: {
    singular: string;
    plural: string;
  };
  /** Given, the host holds the number: a reset from outside shows. */
  value?: number;
}

/** The decimals a step has: 0.5 has one. */
const decimalsOf = (step: number): number =>
  (String(step).split(".")[1] ?? "").length;

export default function NumberInput({
  id,
  defaultValue,
  disabled,
  error,
  label,
  minValue = 0,
  maxValue = Number.POSITIVE_INFINITY,
  name,
  onChange,
  optional,
  required,
  step = 1,
  unit,
  value: held,
}: NumberInputProps) {
  const generatedId = useId();
  const inputId = label ? `${id ?? generatedId}-input` : undefined;
  const decimals = decimalsOf(step);
  const [typed, setValue] = useState<number | string>(
    optional ? (defaultValue ?? "") : defaultValue || minValue
  );
  const value = held ?? typed;
  const empty = value === "";
  const round = (number: number) => Number(number.toFixed(decimals));

  // Handle change: whole numbers, or with a step's decimals what is typed
  // so far ("4." on its way to "4.5"), a comma read as the point.
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    let next: number | string;
    if (decimals > 0) {
      const [whole = "", ...rest] = raw
        .replace(",", ".")
        .replace(/[^0-9.]/g, "")
        .split(".");
      next = rest.length > 0 ? `${whole}.${rest.join("")}` : whole;
    } else {
      next = raw ? Number.parseInt(raw.replace(/[^0-9]/g, ""), 10) : "";
      if (Number.isNaN(next)) {
        next = "";
      }
    }

    setValue(next);

    onChange?.(decimals > 0 ? next : raw);
  }

  // Handle blur: a typed value outside the limits settles on the nearest
  // one, and the host hears it — the max used to be enforced by the buttons
  // only. An optional field left empty stays empty.
  function handleBlur() {
    if (optional && empty) {
      return;
    }
    const typed = Number(value);
    const settled = round(
      Math.min(
        maxValue,
        Math.max(minValue, Number.isFinite(typed) ? typed : minValue)
      )
    );
    if (settled !== typed || value !== settled) {
      onChange?.(settled);
    }
    setValue(settled);
  }

  const number = empty ? null : Number(value);

  // Render
  return (
    <div className="ui-number-input" id={id}>
      <input
        aria-invalid={error ? true : undefined}
        disabled={disabled}
        id={inputId}
        inputMode={decimals > 0 ? "decimal" : "numeric"}
        name={name}
        onBlur={handleBlur}
        onChange={handleChange}
        // The label's own trick: it floats once the field isn't empty.
        placeholder={label ? " " : undefined}
        required={required}
        type="text"
        // The number alone, or with its unit: never a trailing space, which
        // a Backspace would take instead of the last digit.
        value={
          empty
            ? ""
            : unit
              ? `${value} ${Number(value) > 1 ? unit.plural : unit.singular}`
              : String(value)
        }
      />

      {label ? <label htmlFor={inputId}>{label}</label> : null}

      <NavButton
        aria-label={label ? `Less ${label.toLowerCase()}` : undefined}
        buttonType="less"
        onClick={() => {
          if (number === null) {
            return;
          }
          if (optional && number <= minValue) {
            onChange?.("");
            setValue("");
          } else if (number > minValue) {
            const next = round(Math.max(minValue, number - step));
            onChange?.(next);
            setValue(next);
          }
        }}
        size="s"
      />

      <NavButton
        aria-label={label ? `More ${label.toLowerCase()}` : undefined}
        buttonType="more"
        onClick={() => {
          if (number === null) {
            onChange?.(minValue);
            setValue(minValue);
          } else if (number < maxValue) {
            const next = round(Math.min(maxValue, number + step));
            onChange?.(next);
            setValue(next);
          }
        }}
        size="s"
      />

      {error ? (
        <div className="error">
          <Icon name="alert" size={12} />

          <p className="t-xxs">{error}</p>
        </div>
      ) : null}
    </div>
  );
}
