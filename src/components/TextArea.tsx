import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent, TextareaHTMLAttributes } from "react";

import FieldError from "./FieldError";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /**
   * Grows with its text, from about two lines to a ceiling, then scrolls:
   * a long note reads whole instead of hiding under the box's edge.
   */
  autoGrow?: boolean;
  /** What is wrong with the text, under the box as a text input's. */
  error?: string;
  label?: string;
}

export default function TextArea({
  autoGrow = false,
  error,
  label,
  defaultValue,
  ...rest
}: TextAreaProps) {
  const [text, setText] = useState<string>("");
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText(defaultValue?.toString() || "");
  }, [defaultValue]);

  // As tall as its text, measured before it paints; the stylesheet keeps
  // it between its floor and its ceiling.
  const shown = rest.value ?? text;
  useLayoutEffect(() => {
    const area = areaRef.current;

    if (!(autoGrow && area)) {
      return;
    }

    area.style.height = "auto";
    const edges = area.offsetHeight - area.clientHeight;
    area.style.height = `${area.scrollHeight + edges}px`;
  }, [autoGrow, shown]);

  function handleChange(e: ChangeEvent<HTMLTextAreaElement>) {
    setText(e.target.value);

    rest.onChange?.(e);
  }

  // Render
  return (
    <div className={autoGrow ? "ui-text-area auto-grow" : "ui-text-area"}>
      <textarea
        aria-invalid={error ? true : undefined}
        className={text.length > 0 ? "filled" : undefined}
        placeholder=" " // Don't remove
        ref={areaRef}
        {...rest}
        onChange={handleChange}
      />

      {label && <label>{label}</label>}

      {error ? <FieldError>{error}</FieldError> : null}
    </div>
  );
}
