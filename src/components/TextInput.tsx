import { useId } from "react";
import type { InputHTMLAttributes } from "react";

import FieldError from "./FieldError";
import Icon from "./Icon";
import Spinner from "./Spinner";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  icon?: string;
  isLoading?: boolean;
  label?: string;
}

export default function TextInput({
  icon,
  id,
  isLoading,
  label,
  error,
  ...rest
}: TextInputProps) {
  // The label names its field for assistive technology and getByLabelText.
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className={`ui-text-input ${icon ? "icon" : ""}`}>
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

      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
}
