import styled from "styled-components";

import { Icon } from "../kit";
import { capitalizeWords } from "../shared/utils";

export interface CarSpecChip {
  icon: string;
  label: string;
}

interface CarSpecs {
  doors?: number | null;
  engine?: string | null;
  fuel?: string | null;
  /** The "large bags" a supplier files as cargo volume. */
  largeBags?: number | null;
  rentalDays?: number | null;
  seats?: number | null;
  smallBags?: number | null;
  transmission?: string | null;
}

/**
 * A car's spec strip, in the search's words — the same rental must not read
 * "5 seats" in one app and "5 seatbelts" in another. Each caller passes the
 * specs its source carries; absent or zero ones stay out.
 */
export const carSpecChips = (specs: CarSpecs): CarSpecChip[] =>
  [
    specs.transmission
      ? { icon: "car", label: capitalizeWords(specs.transmission) }
      : null,
    specs.engine
      ? { icon: "engine", label: capitalizeWords(specs.engine) }
      : null,
    specs.rentalDays
      ? {
          icon: "calendar",
          label: `${specs.rentalDays} day${specs.rentalDays === 1 ? "" : "s"}`,
        }
      : null,
    specs.seats
      ? { icon: "car-seat", label: `${specs.seats} seatbelts` }
      : null,
    specs.largeBags
      ? { icon: "baggage", label: `${specs.largeBags} Large Bags` }
      : null,
    specs.smallBags
      ? { icon: "carry-on", label: `${specs.smallBags} Small Bags` }
      : null,
    specs.doors ? { icon: "car-key", label: `${specs.doors} doors` } : null,
    specs.fuel ? { icon: "engine", label: capitalizeWords(specs.fuel) } : null,
  ].filter((chip): chip is CarSpecChip => Boolean(chip));

/** The car on its light plate — the result card's, so the car looks the same. */
export function CarPlate({ alt, url }: { alt: string; url?: string | null }) {
  return (
    <Plate className="car-plate">
      {url ? (
        <img alt={alt} src={url} />
      ) : (
        <span className="ui-image-placeholder" />
      )}
    </Plate>
  );
}

/** Name, supplier and class, then the spec strip. */
export function CarHeader({
  category,
  chips,
  title,
  vendorLogo,
  vendorName,
}: {
  category?: string | null;
  chips: CarSpecChip[];
  title: string;
  vendorLogo?: string | null;
  vendorName?: string | null;
}) {
  return (
    <Header>
      <div className="top">
        <div>
          <h1 className="t-m">{title}</h1>
          {vendorLogo ? (
            <img
              alt={vendorName ?? "Vendor"}
              className="vendor-logo"
              src={vendorLogo}
            />
          ) : null}
        </div>
        {category ? <p className="t-xs">{category}</p> : null}
      </div>

      {chips.length > 0 ? (
        <div className="bottom t-xs">
          {chips.map((chip) => (
            <div key={chip.label}>
              <Icon name={chip.icon} size={18} />
              <p>{chip.label}</p>
            </div>
          ))}
        </div>
      ) : null}
    </Header>
  );
}

interface Endpoint {
  address?: string | null;
  /** Who you meet there — the counter's or the supplier's name. */
  name?: string | null;
  /** Already worded: "Oct 3, 2026, 10:00 AM". */
  when?: string | null;
}

const mapsHref = (query: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const EndpointColumn = ({
  endpoint,
  label,
}: {
  endpoint: Endpoint;
  label: string;
}) => (
  <section>
    <h2 className="t-s">{label}</h2>
    <div>
      {endpoint.name ? <p className="t-s">{endpoint.name}</p> : null}
      <div>
        {endpoint.address ? (
          <a
            className="t-xs"
            href={mapsHref(endpoint.address)}
            rel="noopener"
            target="_blank"
          >
            {endpoint.address}
          </a>
        ) : null}
        {endpoint.when ? <p className="t-xxs">{endpoint.when}</p> : null}
      </div>
    </div>
  </section>
);

/** Where you collect the car and where you leave it, side by side. */
export function CarEndpoints({
  dropoff,
  pickup,
}: {
  dropoff: Endpoint;
  pickup: Endpoint;
}) {
  return (
    <Endpoints>
      <EndpointColumn endpoint={pickup} label="Pick-up" />
      <EndpointColumn endpoint={dropoff} label="Drop-off" />
    </Endpoints>
  );
}

const Plate = styled.div`
  width: 100%;
  aspect-ratio: 2 / 1;
  background: radial-gradient(
    50% 50% at 50% 100%,
    var(--bgMedium),
    transparent
  );
  display: flex;
  align-items: center;
  justify-content: center;

  /* No car to stand on the plate: the placeholder takes the whole plate. */
  .ui-image-placeholder {
    align-self: stretch;
    width: 100%;
  }

  img {
    width: 360px;
    height: calc(100% - 40px);
    object-fit: contain;
    mix-blend-mode: multiply;
  }

  /* The same flat light plate the result card uses. The light theme's soft
     radial glow becomes a spotlight when it is the only lit thing on a dark
     page, so dark mode gets an even surface instead. */
  body.dark & {
    background: #d4d4d4;
  }
`;

const Header = styled.div`
  .top {
    margin-bottom: 24px;

    .vendor-logo {
      height: 40px;
      width: 120px;
      object-fit: cover;
    }

    > :first-child {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    p {
      color: var(--textNormal);
    }
  }

  .bottom {
    height: 48px;
    border-block: 1px solid var(--borderSoft);
    display: flex;
    align-items: center;

    div {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    /* A phone can't split the strip into equal columns without breaking
       "3 Large Bags" mid-token — two columns of whole specs instead, and the
       row grows with them. */
    @media (max-width: 768px) {
      height: auto;
      padding-block: 12px;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      row-gap: 10px;

      div {
        gap: 8px;

        p {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
  }
`;

const Endpoints = styled.div`
  display: flex;
  gap: 20px;

  > section {
    flex: 1;

    h2 {
      margin-bottom: 16px;
    }

    > div {
      > :first-child {
        margin-bottom: 8px;
      }

      div {
        color: var(--textNormal);

        a {
          margin-bottom: 4px;
          text-decoration: underline;
          display: inline-block;
        }
      }
    }
  }

  @media (max-width: 640px) {
    flex-direction: column;
  }
`;
