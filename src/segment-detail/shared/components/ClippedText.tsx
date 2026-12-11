import { useLayoutEffect, useRef, useState } from "react";
import styled from "styled-components";

import { Tooltip } from "../../kit";

/**
 * One line that trails off when it doesn't fit, and then — only then —
 * shows its whole value in the kit's tooltip on hover. A line that fits
 * gets no bubble and no help cursor.
 */
export default function ClippedText({
  className,
  text,
}: {
  className?: string;
  text: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [clipped, setClipped] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const measure = () => setClipped(element.scrollWidth > element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => observer.disconnect();
  }, [text]);

  return (
    <Styles className={className} disabled={!clipped} label={text}>
      <p ref={ref}>{text}</p>
    </Styles>
  );
}

const Styles = styled(Tooltip)`
  min-width: 0;

  p {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
