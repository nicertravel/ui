import { useContext } from "react";
import styled from "styled-components";

import { Icon, StatusContext } from "../kit";

const capitalize = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1);

/**
 * The round button a booking code sits next to, as the checkout's payment
 * link chip, and it answers as every copy in the app does: a snackbar saying
 * what was copied.
 */
export default function CopyCode({
  code,
  label,
  size = "m",
}: {
  code: string;
  /** What the code is, for the button's name and the snackbar: "booking reference". */
  label: string;
  size?: "m" | "s";
}) {
  const setStatus = useContext(StatusContext);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus({
        autoClose: true,
        description: `${capitalize(label)} copied to clipboard`,
        type: "success",
      });
    } catch {
      setStatus({
        autoClose: true,
        description: `We couldn't copy the ${label}. Try again.`,
        type: "error",
      });
    }
  };

  return (
    <Styles
      aria-label={`Copy ${label}`}
      className={size === "s" ? "small" : undefined}
      onClick={() => void copy()}
      type="button"
    >
      <Icon name="copy" size={size === "s" ? 14 : 16} />
    </Styles>
  );
}

const Styles = styled.button`
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--bgSoft);
  color: var(--highlight);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 300ms;

  &.small {
    width: 28px;
    height: 28px;
  }

  @media (hover: hover) {
    &:hover {
      background: var(--bgMedium);
    }
  }
`;
