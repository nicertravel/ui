// @dsCard group="Forms" name="Choices" subtitle="Check (square, circle, partial), RadioButton, Switch, Toggle, RangeSlider" viewport="760x300" covers="Check RadioButton Switch Toggle RangeSlider"

import {
  Check,
  RadioButton,
  RangeSlider,
  Switch,
  Toggle,
} from "@nicertravel/ui";
import { useState } from "react";

export default function ChoiceCard() {
  const [range, setRange] = useState<[number, number]>([200, 800]);

  return (
    <>
      <div className="row">
        <span className="label t-xxxs">Check</span>
        <Check aria-label="Unchecked" />
        <Check aria-label="Checked" defaultChecked />
        <Check aria-label="Partial" defaultChecked partial />
        <Check aria-label="Circle" circle defaultChecked />
        <span className="label t-xxxs">Radio</span>
        <RadioButton aria-label="First" name="radio-demo" />
        <RadioButton aria-label="Second" defaultChecked name="radio-demo" />
      </div>
      <div className="row">
        <span className="label t-xxxs">Switch</span>
        <Switch aria-label="Large" defaultChecked size="l" />
        <Switch aria-label="Small" size="s" />
        <span className="label t-xxxs">Toggle</span>
        <Toggle
          options={[
            { label: "List", onClick: () => null },
            { label: "Map", onClick: () => null },
          ]}
        />
        <Toggle
          options={[
            { iconLeft: "plane", label: "Flights", onClick: () => null },
            { iconLeft: "lodging", label: "Stays", onClick: () => null },
            { iconLeft: "car", label: "Cars", onClick: () => null },
          ]}
          size="l"
        />
      </div>
      <div className="row">
        <span className="label t-xxxs">RangeSlider</span>
        <div className="col grow">
          <RangeSlider
            labels={[`$${range[0]}`, `$${range[1]}`]}
            max={1000}
            min={0}
            onChange={setRange}
            step={10}
            value={range}
          />
        </div>
      </div>
    </>
  );
}
