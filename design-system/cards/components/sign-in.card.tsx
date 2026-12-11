// @dsCard group="Screens" name="Sign-in card" subtitle="Portal and Octopus sign-in: contact step by email; logo, wordmark and photo come from the host" viewport="1280x760" covers="SignInCard"

import type { SignInMethod } from "@nicertravel/ui";
import { SignInCard } from "@nicertravel/ui";
import { useState } from "react";

import placeholder from "../../../src/assets/image-placeholder-light.svg";
import photo from "../../../src/assets/lodging-placeholder.jpg";

export default function SignInCardCard() {
  const [method, setMethod] = useState<SignInMethod>("email");
  const [email, setEmail] = useState("");

  return (
    <SignInCard
      email={email}
      logoSrc={placeholder}
      method={method}
      onChangeContact={() => null}
      onCode={() => null}
      onEmail={setEmail}
      onMethod={setMethod}
      onPhone={() => null}
      onResend={() => null}
      onSubmit={() => null}
      photoSrc={photo}
      step="contact"
      wordmarkSrc={placeholder}
    />
  );
}
