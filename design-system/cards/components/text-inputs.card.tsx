// @dsCard group="Forms" name="Text fields" subtitle="TextInput, TextArea, NumberInput, PriceInput, FieldError: labels sit on the border" viewport="760x420" covers="TextInput TextArea NumberInput PriceInput FieldError"

import {
  FieldError,
  NumberInput,
  PriceInput,
  TextArea,
  TextInput,
} from "@nicertravel/ui";

export default function TextInputsCard() {
  return (
    <div className="cols">
      <TextInput label="Email" />
      <TextInput
        defaultValue="Lisbon"
        icon="search"
        label="Destination"
        onClear={() => null}
      />
      <TextInput
        defaultValue="jane@"
        error="Enter a full email address"
        label="Email"
      />
      <NumberInput
        label="Guests"
        minValue={1}
        unit={{ plural: "guests", singular: "guest" }}
        value={2}
      />
      <PriceInput
        currencySelector
        defaultCurrency="USD"
        defaultValue="1240"
        aria-label="Amount"
      />
      <TextArea label="Notes" />
      <div className="col">
        <span className="label t-xxxs">FieldError</span>
        <FieldError>The card number is incomplete</FieldError>
      </div>
    </div>
  );
}
