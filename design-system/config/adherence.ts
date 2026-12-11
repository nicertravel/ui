/**
 * Raw elements a mock must not hand-roll, and the kit component to use
 * instead. Feeds react/forbid-elements in _adherence.oxlintrc.json.
 */
export const forbiddenElements: { element: string; message: string }[] = [
  {
    element: "button",
    message: "Use Button, IconButton or NavButton from NicerUI.",
  },
  {
    element: "input",
    message:
      "Use TextInput, NumberInput, PriceInput, PhoneInput, DateInputV2 or Check from NicerUI.",
  },
  { element: "select", message: "Use Select from NicerUI." },
  { element: "textarea", message: "Use TextArea from NicerUI." },
  {
    element: "dialog",
    message: "Use Modal, Dialog or DetailDrawer from NicerUI.",
  },
];
