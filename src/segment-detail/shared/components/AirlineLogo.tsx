import { useState } from "react";

import { Icon } from "../../kit";

interface Props {
  alt?: string;
  size?: number;
  src?: string | null;
}

/**
 * Renders an airline logo with a plane-icon fallback when the source is
 * missing (provider didn't return a URL) or the image fails to load (URL
 * returns 404 / network error). Previously consumers either rendered a
 * blank `<img>` or no element at all — this gives a consistent visual
 * placeholder so flight cards never end up with an empty slot.
 */
export default function AirlineLogo({ alt, size = 16, src }: Props) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return <Icon name="plane" size={size} />;
  }

  return (
    <img
      alt={alt}
      height={size}
      onError={() => setHasError(true)}
      src={src}
      width={size}
    />
  );
}
