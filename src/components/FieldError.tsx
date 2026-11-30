import type { ReactNode } from "react";

import Icon from "./Icon";

interface FieldErrorProps {
  children: ReactNode;
  /** Where a host places it: over a save bar, under a field of its own. */
  className?: string;
  id?: string;
}

/**
 * What is wrong with a field, the same everywhere: the alert icon and one
 * short line, in the negative tone. Every field's `error` renders it, and a
 * host that checks a field of its own puts it under that field. The `error`
 * class stays for the hosts that already style a field's error by it.
 */
export function FieldError({ children, className, id }: FieldErrorProps) {
  return (
    <div
      className={["ui-field-error", "error", className]
        .filter(Boolean)
        .join(" ")}
      id={id}
      role="alert"
    >
      <Icon name="alert" size={12} />
      <p className="t-xxs">{children}</p>
    </div>
  );
}

export default FieldError;
