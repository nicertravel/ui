import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import type { MutableRefObject, ReactNode } from "react";
import { createPortal } from "react-dom";
// Aliased: `Map` would shadow the global Map constructor in consumers.
import MapGL from "react-map-gl/mapbox";
import type { MapRef } from "react-map-gl/mapbox";
import styled from "styled-components";

import { Icon } from "../kit";
import { SATELLITE_MAP_STYLE, useMapStyle } from "./map-theme";

/** How long the frame must hold still before the map re-projects. */
const RESIZE_SETTLE_MS = 160;

/** Stable identity — a fresh object every render churns the map's DOM. */
const CANVAS_STYLE = { height: "100%", width: "100%" };

export interface MapTools {
  fullscreen?: boolean;
  satellite?: boolean;
  zoom?: boolean;
}

interface Props {
  /** Markers, sources, layers — anything react-map-gl renders inside a map. */
  children?: ReactNode;
  className?: string;
  /** Extra controls stacked ABOVE the built-in ones (search, filters…). */
  controls?: ReactNode;
  /**
   * Full screen's layer. The default sits under the segment drawers, so a
   * pin opened from full screen still layers right; a map shown inside a
   * modal needs to rise above that modal's overlay instead.
   */
  expandedZIndex?: number;
  /** Anything floating over the map: a segment card, a legend, a strip. */
  footer?: ReactNode;
  /**
   * Opens framing these corners (`[[west, south], [east, north]]`) instead
   * of the centre and zoom — a map of many points starts with all of them in
   * view, not a jump after the first frame.
   */
  initialBounds?: {
    bounds: [[number, number], [number, number]];
    padding?:
      | number
      | { bottom: number; left: number; right: number; top: number };
  };
  initialLatitude: number;
  initialLongitude: number;
  initialZoom?: number;
  /** Off for previews: no dragging, no scroll-zoom stealing the page. */
  interactive?: boolean;
  /** Filled with the underlying map so callers can flyTo / fitBounds. */
  mapRef?: MutableRefObject<MapRef | null>;
  /** Anywhere on the map — callers use it to dismiss their own popovers. */
  onClick?: () => void;
  /**
   * The basemap and first frame are drawn — a modal can wait for it instead
   * of opening onto a blank canvas that fills in tile by tile.
   */
  onLoad?: () => void;
  /** The app's Mapbox access token. */
  token: string;
  tools?: MapTools;
}

/**
 * Every Mapbox surface in the apps, in one place: booking's trip map and
 * segment-detail previews, the portal's, and whatever comes next.
 *
 * It owns the parts that are the same everywhere — theme-aware basemap, the
 * canvas that actually resizes with its container, and the generic controls
 * (zoom, satellite, full screen) — and leaves what's specific to the caller:
 * `children` are the markers, `controls` are extra buttons in the same stack,
 * `footer` is whatever floats over the map. That's how the same component can
 * be a full trip map and a 180px preview inside a drawer.
 */
export default function NicerMap({
  children,
  className,
  controls,
  expandedZIndex,
  footer,
  initialBounds,
  initialLatitude,
  initialLongitude,
  initialZoom = 12,
  interactive = true,
  mapRef,
  onClick,
  onLoad,
  token,
  tools,
}: Props) {
  const internalRef = useRef<MapRef | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const themeStyle = useMapStyle();

  const [satellite, setSatellite] = useState(false);
  const [expanded, setExpanded] = useState(false);
  // A compact preview may trim its toolbar, but full screen always has the
  // room — every built-in tool shows once the map owns the viewport.
  const showTool = (enabled?: boolean): boolean => Boolean(enabled) || expanded;

  const setMap = (instance: MapRef | null) => {
    internalRef.current = instance;

    if (mapRef) {
      mapRef.current = instance;
    }
  };

  // Mapbox sizes its canvas once and never notices its container changing.
  // Resized only once the size SETTLES: every resize() reallocates the WebGL
  // drawing buffer, which blanks the canvas for a frame — doing that on each
  // frame of a column drag is a flicker. While the drag runs the canvas
  // simply stretches, then snaps to the real projection.
  useEffect(() => {
    const frame = frameRef.current;

    if (!frame) {
      return;
    }

    internalRef.current?.resize();

    let timer = 0;

    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(
        () => internalRef.current?.resize(),
        RESIZE_SETTLE_MS
      );
    });

    observer.observe(frame);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [expanded]);

  // Escape leaves full screen — the expected way out of anything full screen.
  useEffect(() => {
    if (!expanded) {
      return;
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

  const content = (
    <Styles
      className={clsx(className, { expanded })}
      onClick={onClick}
      ref={frameRef}
      style={
        expanded && expandedZIndex ? { zIndex: expandedZIndex } : undefined
      }
    >
      <MapGL
        attributionControl={false}
        doubleClickZoom={interactive}
        dragPan={interactive}
        dragRotate={false}
        initialViewState={
          initialBounds
            ? {
                bounds: initialBounds.bounds,
                fitBoundsOptions: {
                  maxZoom: 14,
                  padding: initialBounds.padding ?? 48,
                },
              }
            : {
                latitude: initialLatitude,
                longitude: initialLongitude,
                zoom: initialZoom,
              }
        }
        mapboxAccessToken={token}
        mapStyle={satellite ? SATELLITE_MAP_STYLE : themeStyle}
        onLoad={onLoad}
        // Mercator, not the default globe: a two-airport route zooms far
        // enough out that the globe renders as a floating teal sphere
        // inside a 200px preview strip.
        projection="mercator"
        ref={setMap}
        scrollZoom={interactive}
        style={CANVAS_STYLE}
        touchZoomRotate={interactive}
      >
        {children}
      </MapGL>

      <div className="controls">
        {controls}

        {showTool(tools?.satellite) ? (
          <button
            aria-label={satellite ? "Show map" : "Show satellite"}
            className={clsx("control", { on: satellite })}
            data-label={satellite ? "Map view" : "Satellite view"}
            onClick={() => setSatellite((on) => !on)}
            type="button"
          >
            <Icon name="world" size={16} />
          </button>
        ) : null}

        {showTool(tools?.fullscreen) ? (
          <button
            aria-label={expanded ? "Exit full screen" : "Full screen"}
            className="control"
            data-label={expanded ? "Exit full screen" : "Full screen"}
            onClick={() => setExpanded((open) => !open)}
            type="button"
          >
            <Icon
              misc={expanded}
              name={expanded ? "misc-cancel" : "expand"}
              size={expanded ? 12 : 16}
            />
          </button>
        ) : null}
      </div>

      {/* One pill, two halves — the zoom pair reads as a single control, and
          it sits bottom-right where every map puts it. */}
      {showTool(tools?.zoom) ? (
        <div className="zoom">
          <button
            aria-label="Zoom in"
            className="zoom-btn"
            data-label="Zoom in"
            onClick={() => internalRef.current?.zoomIn()}
            type="button"
          >
            <Icon misc name="misc-plus" size={12} />
          </button>

          <button
            aria-label="Zoom out"
            className="zoom-btn"
            data-label="Zoom out"
            onClick={() => internalRef.current?.zoomOut()}
            type="button"
          >
            <Icon misc name="misc-minus" size={12} />
          </button>
        </div>
      ) : null}

      {footer}
    </Styles>
  );

  // Full screen goes on <body>: inside a column (or a drawer) it could only
  // ever be as big as its container. Under the segment detail's z-index, so
  // opening a pin from here still layers correctly.
  return expanded ? createPortal(content, document.body) : content;
}

// Styles
const Styles = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  overflow: hidden;

  &.expanded {
    position: fixed;
    inset: 0;
    z-index: 900;
    border-radius: 0;
    background: var(--bgPrimary);
  }

  /* Mapbox's logo stays: their terms require the attribution, and the native
     app is no precedent for hiding it — it doesn't use Mapbox at all
     (react-native-maps). Toning it down is as far as this goes. */
  .mapboxgl-ctrl-logo {
    opacity: 0.5;
    transform: scale(0.85);
    transform-origin: bottom left;
  }

  .controls {
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
    z-index: 2;

    &:empty {
      display: none;
    }
  }

  .control {
    position: relative;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 1px solid var(--borderSoft);
    background: var(--bgPrimary);
    color: var(--highlight);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 8px 16px 0 rgba(0, 0, 0, 0.1);

    &.on {
      background: var(--brandBg);
      color: var(--brandHighlight);
      border-color: transparent;
    }

    /* Leaving the map is the one control that isn't about the map — it reads
       as the dark action it is, like the FAB that opened it. */
    &.close-map {
      background: var(--gray875, #202020);
      color: #fff;
      border-color: transparent;
    }
  }

  /* Tooltip to the LEFT — these buttons hug the right edge, so anything
     below or right would fall off the map. */
  [data-label] {
    position: relative;

    &::after {
      content: attr(data-label);
      position: absolute;
      right: calc(100% + 8px);
      top: 50%;
      transform: translateY(-50%);
      padding: 6px 10px;
      border-radius: 8px;
      background: var(--brandBg);
      color: var(--brandHighlight);
      font-size: 11px;
      line-height: 16px;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 150ms;
    }

    &:hover::after {
      opacity: 1;
    }
  }

  .zoom {
    position: absolute;
    right: 12px;
    bottom: 16px;
    z-index: 2;
    width: 40px;
    border-radius: 20px;
    border: 1px solid var(--borderSoft);
    background: var(--bgPrimary);
    box-shadow: 0 8px 16px 0 rgba(0, 0, 0, 0.1);
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .zoom-btn {
      height: 40px;
      border: none;
      background: none;
      color: var(--highlight);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 150ms;

      &:first-child {
        border-bottom: 1px solid var(--borderSoft);
      }

      &:hover {
        background: var(--bgSoft);
      }
    }
  }

  /* A preview's controls scale down with it. */
  &.compact {
    .control,
    .zoom {
      width: 32px;
    }

    .control {
      height: 32px;
    }

    .zoom-btn {
      height: 32px;
    }

    .controls {
      top: 8px;
      right: 8px;
      gap: 6px;
    }

    .zoom {
      right: 8px;
      bottom: 8px;
    }
  }

  &.expanded.compact {
    .control,
    .zoom {
      width: 40px;
    }

    .control,
    .zoom-btn {
      height: 40px;
    }
  }
`;
