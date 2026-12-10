// @dsCard group="Forms" name="Phone and card" subtitle="PhoneInput with its dial-code picker, CardInput" viewport="760x220" covers="PhoneInput CardInput"

import { CardInput, PhoneInput } from "@nicertravel/ui";

export default function PhoneCardCard() {
  return (
    <div className="cols">
      {/* A dial code up front: without one the field looks the visitor's country up online. */}
      <PhoneInput defaultDialCode="+1" />
      <CardInput includeCvv />
    </div>
  );
}
