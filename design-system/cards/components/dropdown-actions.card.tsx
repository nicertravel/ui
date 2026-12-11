// @dsCard group="Components" name="Dropdown and actions" subtitle="Dropdown with checks and sections; Option for a list of your own; the Actions menu" viewport="760x510" covers="Dropdown Option Actions"

import { Actions, Button, Dropdown, IconButton, Option } from "@nicertravel/ui";
import { useRef, useState } from "react";

const OPTIONS = [
  { label: "Lisbon", section: "Portugal", value: "LIS" },
  { label: "Porto", section: "Portugal", value: "OPO" },
  { description: "Jorge Chávez", label: "Lima", section: "Peru", value: "LIM" },
];

export default function DropdownActionsCard() {
  const list = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const [listOpen, setListOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(true);

  return (
    <div className="stack">
      <div className="cols open-menus">
        <div className="col">
          <Button
            buttonType="secondary"
            dropdown
            label="Destination"
            onClick={() => setListOpen(true)}
            ref={list}
            size="m"
          />
          <Dropdown
            anchorEl={list}
            options={OPTIONS}
            selectedOptions={["LIS"]}
            setVisible={setListOpen}
            showChecks
            visible={listOpen}
          />
        </div>
        <div className="col right">
          <IconButton
            aria-label="Actions"
            buttonType="tertiary"
            icon="options"
            onClick={() => setMenuOpen(true)}
            ref={menu}
            size="m"
          />
          <Actions
            options={[
              { action: () => null, icon: "pencil", label: "Edit" },
              { action: () => null, icon: "copy", label: "Duplicate" },
              {
                action: () => null,
                destructive: true,
                icon: "trash",
                label: "Delete",
              },
            ]}
            setVisible={setMenuOpen}
            triggerRef={menu}
            visible={menuOpen}
          />
        </div>
      </div>
      <span className="label t-xxxs">
        Option, in a ui-dropdown list of your own
      </span>
      <div className="open-list">
        <ul className="ui-dropdown choices">
          <Option checked option={{ label: "Lisbon", value: "LIS" }} />
          <Option
            option={{
              description: "Jorge Chávez",
              label: "Lima",
              value: "LIM",
            }}
            showCheck
          />
        </ul>
      </div>
    </div>
  );
}
