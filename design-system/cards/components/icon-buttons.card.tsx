// @dsCard group="Components" name="Icon buttons, icons and spinner" subtitle="IconButton, NavButton, Icon sizes, Spinner, Grip, Separator" viewport="760x300" covers="IconButton NavButton Icon Spinner Grip Separator"

import {
  Grip,
  Icon,
  IconButton,
  NavButton,
  Separator,
  Spinner,
} from "@nicertravel/ui";

const TYPES = ["primary", "secondary", "tertiary", "destructive"] as const;
const NAV = ["back", "forward", "cancel", "more", "less"] as const;

export default function IconButtonsCard() {
  return (
    <>
      <div className="row">
        <span className="label t-xxxs">IconButton</span>
        {TYPES.map((type) => (
          <IconButton
            aria-label={type}
            buttonType={type}
            icon="plus"
            key={type}
            size="m"
          />
        ))}
        <IconButton
          aria-label="Share"
          buttonType="secondary"
          circle
          icon="share"
          size="m"
        />
        <IconButton
          aria-label="Delete"
          buttonType="tertiary"
          icon="trash"
          size="s"
        />
      </div>
      <div className="row">
        <span className="label t-xxxs">NavButton</span>
        {NAV.map((type) => (
          <NavButton aria-label={type} buttonType={type} key={type} size="l" />
        ))}
        <NavButton aria-label="Back" buttonType="back" size="s" />
      </div>
      <div className="row">
        <span className="label t-xxxs">Icon</span>
        {[8, 12, 16, 18, 24].map((size) => (
          <Icon key={size} name="plane" size={size} />
        ))}
        <Separator orientation="vertical" />
        <Spinner size={24} />
        <Spinner size={16} />
        <Separator orientation="vertical" />
        <Grip />
      </div>
      <Separator orientation="horizontal" />
    </>
  );
}
