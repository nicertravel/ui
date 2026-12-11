// @dsCard group="Components" name="Tags and tooltips" subtitle="Tag types, removable tag, Tooltip, TooltipBubble" viewport="760x220" covers="Tag Tooltip TooltipBubble"

import { Icon, Tag, Tooltip, TooltipBubble } from "@nicertravel/ui";
import { useRef } from "react";

const TYPES = [
  "default",
  "positive",
  "warning",
  "negative",
  "disabled",
] as const;

const LABELS = {
  default: "Draft",
  disabled: "Expired",
  negative: "Canceled",
  positive: "Confirmed",
  warning: "Pending",
};

export default function TagsCard() {
  const anchor = useRef<HTMLSpanElement>(null);

  return (
    <>
      <div className="row">
        {TYPES.map((type) => (
          <Tag key={type} label={LABELS[type]} type={type} />
        ))}
        <Tag label="Lisbon" onRemove={() => null} type="default" />
      </div>
      <div className="row">
        <Tooltip label="Commission is paid after the trip">
          <span className="row t-xs">
            Commission <Icon name="info" size={12} />
          </span>
        </Tooltip>
        <span className="t-xs" ref={anchor}>
          Always open
        </span>
        <TooltipBubble
          anchor={anchor}
          label="A bubble a field opens on its own"
        />
      </div>
    </>
  );
}
