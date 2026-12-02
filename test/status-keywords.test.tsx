// The Keywords button Info adds to Develop's status bar (the
// develop-photo-metadata slot, discussion #294): the kit's StatusButton opens
// the keyword editor in core's Popover above the bar for the open photo, with
// its field focused. Esc and a press outside are the Popover's, which calls
// onClose.

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activate } from "../src/index";
import { KEYWORDS_SLOT_ID, STATUS_KEYWORDS_CLASS, StatusKeywords } from "../src/StatusKeywords";
import { React, initRuntime } from "../src/rt";
import type { PopoverProps } from "../src/safelight";
import { fakeApi, photo, type Rig } from "./support/fake-api";

afterEach(cleanup);

function mount(): Rig {
  const rig = fakeApi({ photos: [photo("a", { keywords: ["beach"] })], activePhotoId: "a" });
  initRuntime(rig.api);
  render(<StatusKeywords />);
  return rig;
}

const trigger = () => screen.getByRole("button", { name: "Keywords" });
const dialog = () => screen.queryByRole("dialog", { name: "Keywords" });
const popover = (rig: Rig): PopoverProps => {
  const props = rig.popover();
  if (!props) throw new Error("Popover never rendered");
  return props;
};

describe("StatusKeywords", () => {
  it("is registered in the develop-photo-metadata slot", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.slots).toEqual([
      { id: KEYWORDS_SLOT_ID, slot: "develop-photo-metadata", component: StatusKeywords },
    ]);
  });

  it("is the kit's StatusButton, with its tooltip", () => {
    mount();
    expect(trigger().getAttribute("data-kit")).toBe("StatusButton");
    expect(trigger().title).toBe("Add or remove this photo's keywords");
    expect(trigger().getAttribute("aria-haspopup")).toBe("dialog");
  });

  it("opens the keyword editor above the bar in core's Popover, against the button's wrapper", () => {
    const rig = mount();
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(dialog()).toBeNull();
    fireEvent.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    const props = popover(rig);
    expect(props.open).toBe(true);
    expect(props.placement).toBe("top-start");
    expect(props.width).toBeUndefined();
    expect(props.anchor?.current).toBe(document.querySelector(`.${STATUS_KEYWORDS_CLASS}`));
    expect(props.anchor?.current?.contains(trigger())).toBe(true);
    expect(dialog()?.textContent).toContain("beach");
  });

  it("focuses the keyword field as it opens", () => {
    mount();
    fireEvent.click(trigger());
    expect(document.activeElement).toBe(screen.getByLabelText("Add keyword"));
  });

  it("adds a keyword to the open photo", () => {
    const rig = mount();
    fireEvent.click(trigger());
    act(() => rig.keywordInput()?.onAdd("sunset"));
    expect(rig.catalog.getState().photos[0].keywords).toEqual(["beach", "sunset"]);
  });

  it("closes when the Popover asks, and toggles from its button", () => {
    const rig = mount();
    fireEvent.click(trigger());
    act(() => popover(rig).onClose());
    expect(dialog()).toBeNull();
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger());
    expect(dialog()).not.toBeNull();
    fireEvent.click(trigger());
    expect(dialog()).toBeNull();
  });

  it("shows nothing with no photo open", () => {
    const rig = fakeApi({ photos: [photo("a")], activePhotoId: null });
    initRuntime(rig.api);
    const { container } = render(<StatusKeywords />);
    expect(container.textContent).toBe("");
  });
});

void React;
