// @dsCard group="Components" name="Button" subtitle="l / m / s · primary, secondary, tertiary, destructive · states" viewport="760x320" covers="Button"

import { Button } from "@nicertravel/ui";

const TYPES = ["primary", "secondary", "tertiary", "destructive"] as const;
const SIZES = ["l", "m", "s"] as const;
const STATES = ["loading", "success", "error", "disabled"] as const;

export default function ButtonCard() {
  return (
    <>
      {SIZES.map((size) => (
        <div className="row" key={size}>
          <span className="label t-xxxs">Size {size}</span>
          {TYPES.map((type) => (
            <Button buttonType={type} key={type} label="Book" size={size} />
          ))}
          <Button
            buttonType="secondary"
            iconLeft="plus"
            iconSize={12}
            label="Add"
            size={size}
          />
        </div>
      ))}
      <div className="row">
        <span className="label t-xxxs">State</span>
        {STATES.map((state) => (
          <Button
            buttonType="primary"
            key={state}
            label="Save"
            size="m"
            state={state}
          />
        ))}
        <Button buttonType="secondary" dropdown label="More" size="m" />
      </div>
    </>
  );
}
