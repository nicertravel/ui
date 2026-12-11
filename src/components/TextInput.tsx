import { useId, useRef } from "react";
import type { InputHTMLAttributes } from "react";

import FieldError from "./FieldError";
import Icon from "./Icon";
import Spinner from "./Spinner";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  icon?: string;
  isLoading?: boolean;
  label?: string;
  /**
   * Empties the field: with it, an X shows at the field's right while it
   * holds text, and puts the cursor back in it. The host clears its value.
   */
  onClear?: () => void;
}

export default function TextInput({
  icon,
  id,
  isLoading,
  label,
  error,
  onClear,
  ...rest
}: TextInputProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  // While it loads, the spinner has the X's place.
  const clearable =
    onClear !== undefined && !isLoading && String(rest.value ?? "") !== "";

  // The label names its field for assistive technology and getByLabelText.
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div
      className={[
        "ui-text-input",
        icon ? "icon" : "",
        clearable ? "clearable" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      ref={wrapperRef}
    >
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
        id={inputId}
        placeholder=" " // Don't remove
        type="text"
        {...rest}
      />

      {label && <label htmlFor={inputId}>{label}</label>}

      {icon && <Icon name={icon} size={16} />}

      {isLoading && <Spinner color="light" size={16} />}

      {clearable ? (
        <button
          aria-label="Clear"
          className="clear"
          onClick={() => {
            const input = wrapperRef.current?.querySelector("input");
            onClear();

            if (input) {
              // A host that empties its value to `undefined` stops
              // controlling the input, which would keep the old text.
              input.value = "";
              input.focus();
            }
          }}
          // The field keeps the cursor: a list open under it stays open.
          onMouseDown={(event) => event.preventDefault()}
          type="button"
        >
          <Icon misc name="misc-cancel" />
        </button>
      ) : null}

      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
}
