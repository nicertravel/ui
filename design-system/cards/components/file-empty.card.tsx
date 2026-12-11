// @dsCard group="Components" name="File input and empty state" subtitle="FileInput drop box, EmptyState for a whole empty view" viewport="760x340" covers="FileInput EmptyState"

import { EmptyState, FileInput } from "@nicertravel/ui";

export default function FileEmptyCard() {
  return (
    <div className="cols">
      <FileInput label="Attachments" onFiles={() => null} />
      <EmptyState
        button={{ buttonType: "primary", label: "Create trip", size: "m" }}
        description="Trips you plan for your travelers show up here."
        icon="survey"
        title="No trips yet"
      />
    </div>
  );
}
