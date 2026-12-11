import type React from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Placement = "auto" | "top" | "bottom";

interface TooltipProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "content"
> {
  children: React.ReactNode;
  content?: React.ReactNode;
  dependencies?: unknown[];
  label?: React.ReactNode;
  maxWidth?: number; // default 300
  minWidth?: number; // default 100
  offset?: number; // default 8
  padding?: number; // default 16
  placement?: Placement; // "auto" (default), "top" o "bottom"
  tooltipClassName?: string;
  tooltipStyle?: React.CSSProperties;
}

const BASE_TOOLTIP_STYLE: React.CSSProperties = {
  left: 0,
  pointerEvents: "none",
  position: "absolute",
  top: 0,
  transform: "translate(-9999px, -9999px)",
  visibility: "hidden",
  zIndex: 1000,
};

export default function Tooltip({
  content,
  label,
  children,
  placement = "auto",
  minWidth = 155,
  maxWidth = 160,
  offset = 8,
  padding = 16,
  className,
  tooltipClassName,
  tooltipStyle,
  dependencies = [],
  style: containerStyle,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: TooltipProps) {
  const [visible, setVisible] = useState(false);

  const [style, setStyle] = useState<React.CSSProperties>(() => ({
    ...BASE_TOOLTIP_STYLE,
    backgroundColor: "white",
    border: "1px solid var(--gray200)",
    borderRadius: "6px",
    boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
    color: "#000000",
    fontSize: "12px",
    lineHeight: "1.4",
    padding: "8px",
    whiteSpace: "normal",
    wordWrap: "break-word",
    ...tooltipStyle,
  }));

  const tooltipRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const node = content ?? label;

  const calculatePosition = () => {
    if (!(tooltipRef.current && containerRef.current)) {
      return;
    }

    const container = containerRef.current;
    const tooltip = tooltipRef.current;

    const containerRect = container.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const availableSpaceRight = viewportWidth - containerRect.left - padding;
    const availableSpaceLeft = containerRect.right - padding;
    const childrenWidth = containerRect.width;

    const tooltipWidth =
      availableSpaceRight >= minWidth
        ? Math.min(maxWidth, availableSpaceRight, childrenWidth)
        : Math.min(maxWidth, Math.max(minWidth, availableSpaceLeft));

    let left = 0;
    let transformX = 0;

    if (availableSpaceRight >= minWidth) {
      left = 0;
      transformX = 0;
    } else {
      left = 0;
      transformX = -tooltipWidth + container.offsetWidth;
    }

    let top = container.offsetHeight + offset;
    let transformY = 0;

    const spaceBelow = viewportHeight - containerRect.bottom - offset;
    const canPlaceAbove = containerRect.top > tooltipRect.height + offset;

    if (
      placement === "top" ||
      (placement === "auto" && spaceBelow < tooltipRect.height && canPlaceAbove)
    ) {
      top = -offset;
      transformY = -tooltipRect.height;
    } else {
      top = container.offsetHeight + offset;
      transformY = 0;
    }

    setStyle((prev) => ({
      ...prev,
      left,
      maxWidth,
      minWidth,
      pointerEvents: "auto",
      top,
      transform: `translate(${transformX}px, ${transformY}px)`,
      visibility: "visible",
      width: tooltipWidth,
      willChange: "transform, width, left, top",
    }));
  };

  useLayoutEffect(() => {
    if (!visible) {
      return;
    }

    const raf = requestAnimationFrame(() => {
      calculatePosition();
      requestAnimationFrame(calculatePosition);
    });

    return () => cancelAnimationFrame(raf);
  }, [
    visible,
    placement,
    minWidth,
    maxWidth,
    offset,
    padding,
    ...dependencies,
  ]);

  // Responder a resize/scroll
  useEffect(() => {
    if (!visible) {
      return;
    }

    const handle = () => calculatePosition();
    window.addEventListener("resize", handle);
    window.addEventListener("scroll", handle, true);

    return () => {
      window.removeEventListener("resize", handle);
      window.removeEventListener("scroll", handle, true);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const tooltip = tooltipRef.current;
    const container = containerRef.current;

    if (!(tooltip && container)) {
      return;
    }

    const ro = new ResizeObserver(() => calculatePosition());
    ro.observe(tooltip);
    ro.observe(container);

    return () => ro.disconnect();
  }, [visible]);

  return (
    <div
      className={`ui-tooltip ${className || ""}`}
      ref={containerRef}
      style={{
        display: "inline-block",
        position: "relative",
        ...containerStyle,
      }}
      {...rest}
      onMouseEnter={(e) => {
        setVisible(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setVisible(false);
        onMouseLeave?.(e);
      }}
    >
      {visible && (
        <div
          aria-hidden={!visible}
          className={`ui-tooltip__content ${tooltipClassName || ""}`}
          ref={tooltipRef}
          role="tooltip"
          style={style}
        >
          {node}
        </div>
      )}
      {children}
    </div>
  );
}
