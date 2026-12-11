// @dsCard group="Overlays" name="Modal" subtitle="Title, the X top right, one action at the bottom" viewport="760x520" covers="Modal"

import { Modal, TextInput } from "@nicertravel/ui";
import { useState } from "react";

export default function ModalCard() {
  const [visible, setVisible] = useState(true);

  return (
    <Modal
      button={{ buttonType: "primary", label: "Save", size: "l" }}
      setVisible={setVisible}
      title="Rename trip"
      visible={visible}
    >
      <TextInput defaultValue="Lisbon in March" label="Trip name" />
    </Modal>
  );
}
