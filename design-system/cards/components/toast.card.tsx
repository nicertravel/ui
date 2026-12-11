// @dsCard group="Feedback" name="Toast" subtitle="Raised through StatusContext: success, error, warning, info, with an action" viewport="760x260" covers="Toast"

import { Button, StatusContext, Toast } from "@nicertravel/ui";
import { useContext, useState } from "react";

export default function ToastCard() {
  const setStatus = useContext(StatusContext);
  const [shown, setShown] = useState(true);

  return (
    <div className="row">
      {(["success", "error", "warning", "info"] as const).map((type) => (
        <Button
          buttonType="secondary"
          key={type}
          label={type[0]?.toUpperCase() + type.slice(1)}
          onClick={() => {
            setShown(false);
            setStatus({
              autoClose: true,
              description: `A ${type} message`,
              type,
            });
          }}
          size="m"
        />
      ))}
      <Toast
        action={{ icon: "rotate-left", label: "Undo", onClick: () => null }}
        description="Segment removed"
        setVisible={setShown}
        type="success"
        visible={shown}
      />
    </div>
  );
}
