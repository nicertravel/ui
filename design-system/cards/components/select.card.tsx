// @dsCard group="Forms" name="Select and autocomplete" subtitle="Select (standard, outlined, searchable), Autocomplete" viewport="760x260" covers="Select Autocomplete"

import { Autocomplete, Select } from "@nicertravel/ui";

const ROOMS = [
  { label: "1 room", value: "1" },
  { label: "2 rooms", value: "2" },
  { label: "3 rooms", value: "3" },
];

const CITIES = [
  { label: "Lisbon", value: "LIS" },
  { label: "Lima", value: "LIM" },
  { label: "London", value: "LON" },
];

export default function SelectCard() {
  return (
    <div className="cols">
      <Select aria-label="Rooms" options={ROOMS} placeholder="Rooms" />
      <Select
        aria-label="Rooms"
        options={ROOMS}
        placeholder="Rooms"
        variant="outlined"
      />
      <Select aria-label="Rooms" defaultValue="2" options={ROOMS} searchable />
      <Autocomplete label="City" options={CITIES} />
    </div>
  );
}
