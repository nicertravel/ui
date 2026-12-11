// @dsCard group="Overlays" name="Dialog" subtitle="Confirmation: the X closes it, so its one action is the destructive one" viewport="760x420" covers="Dialog"

import { Dialog } from "@nicertravel/ui";

export default function DialogCard() {
  return (
    <Dialog
      actions={[
        {
          hierarchy: "destructive",
          label: "Delete permanently",
          onClick: () => null,
        },
      ]}
      description="The trip and its segments are deleted. This action cannot be undone."
      setVisible={() => null}
      title="Delete this trip?"
    />
  );
}
