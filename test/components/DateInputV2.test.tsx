// @vitest-environment jsdom
import { act } from "react";
import { expect, it, vi } from "vite-plus/test";

import { DateInputV2 } from "../../src/components/DateInputV2";
import {
  change,
  click,
  getByPlaceholderText,
  getByRole,
  getByText,
  keyDown,
  queryByRole,
  render,
} from "../support/render";

const field = () => getByPlaceholderText("Select date");

it.each([
  ["2026-10-21", "10-21-2026"],
  ["", ""],
  ["null", ""],
  [undefined, ""],
])("shows %j as %j", (value, shown) => {
  render(<DateInputV2 setCalendarVisible={vi.fn()} value={value} />);

  expect(field().value).toBe(shown);
});

it("names its field and its button after the label", () => {
  render(<DateInputV2 label="Check-in" setCalendarVisible={vi.fn()} />);

  expect(getByText("Check-in").getAttribute("for")).toBe(field().id);
  expect(getByRole("button", "Choose check-in")).toBeTruthy();
});

it("names its button for a date when it has no label", () => {
  render(<DateInputV2 setCalendarVisible={vi.fn()} />);

  expect(getByRole("button", "Choose date")).toBeTruthy();
});

it.each([
  ["a click on the field", () => click(field())],
  ["Enter on the field", () => keyDown(field(), "Enter")],
  ["Space on the field", () => keyDown(field(), " ")],
  ["its button", () => click(getByRole("button", "Choose date"))],
])("opens the calendar from %s", (_case, open) => {
  const setCalendarVisible = vi.fn();
  render(<DateInputV2 setCalendarVisible={setCalendarVisible} />);

  open();

  expect(setCalendarVisible).toHaveBeenCalledExactlyOnceWith(true);
});

it("stays shut while disabled", () => {
  const setCalendarVisible = vi.fn();
  render(<DateInputV2 disabled setCalendarVisible={setCalendarVisible} />);

  click(field());
  keyDown(field(), "Enter");
  click(getByRole("button", "Choose date"));

  expect(setCalendarVisible).not.toHaveBeenCalled();
});

/** The format shown over a typed field while it has the cursor. */
const format = () => document.querySelector(".ui-date-input > .format");

it("rests on its name and shows the format while it has the cursor", () => {
  render(
    <DateInputV2
      onType={vi.fn()}
      placeholder="Check-in"
      setCalendarVisible={vi.fn()}
      value=""
    />
  );
  const input = getByPlaceholderText("Check-in");

  expect(format()).toBeNull();

  act(() => input.focus());

  expect(input.placeholder).toBe("");
  expect(format()?.textContent).toBe("MM-DD-YYYY");

  change(input, "12");

  expect(input.value).toBe("12");
  expect(format()?.textContent).toBe("12-DD-YYYY");
});

it("hands a whole typed day on as YYYY-MM-DD, its dashes added", () => {
  const onType = vi.fn();
  render(<DateInputV2 onType={onType} setCalendarVisible={vi.fn()} value="" />);
  const input = field();

  act(() => input.focus());
  change(input, "12242026");

  expect(input.value).toBe("12-24-2026");
  expect(onType).toHaveBeenCalledExactlyOnceWith("2026-12-24");
  expect(format()).toBeNull();
});

it("says a day out of range in a bubble, gone with the cursor", () => {
  const onType = vi.fn();
  render(
    <DateInputV2
      minDate="2026-11-30"
      onType={onType}
      setCalendarVisible={vi.fn()}
      value=""
    />
  );
  const input = field();

  act(() => input.focus());
  change(input, "12122001");

  expect(onType).not.toHaveBeenCalled();
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(getByRole("tooltip").textContent).toBe(
    "Enter a date from Nov 30, 2026."
  );

  act(() => input.blur());

  expect(queryByRole("tooltip")).toBeNull();
  expect(input.value).toBe("");
});

it("shows the host's error under the field", () => {
  render(
    <DateInputV2
      error="Pick a due date"
      setCalendarVisible={vi.fn()}
      value=""
    />
  );

  expect(getByText("Pick a due date").closest(".ui-field-error")).toBeTruthy();
  expect(field().getAttribute("aria-invalid")).toBe("true");
});
