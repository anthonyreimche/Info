// The keyword editor over a real zustand catalogue store. Chips, the field, the
// suggestion list and its keys are the kit's KeywordInput; the editor hands it
// the active photo's keywords (or the keywords every selected photo shares) and
// the catalogue's keywords with their counts, routes its adds and removes to the
// photo or the selection, and focuses its field for the Library's K shortcut.

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KeywordEditor } from "../src/KeywordEditor";
import { React, initRuntime } from "../src/rt";
import type { CatalogPhoto, KeywordInputProps } from "../src/safelight";
import { fakeApi, photo, type Rig } from "./support/fake-api";

afterEach(cleanup);

function mount(
  options: { photos: CatalogPhoto[]; activePhotoId?: string | null; selectedIds?: string[] },
  props: { focusOnOpen?: boolean } = {},
): Rig {
  const rig = fakeApi(options);
  initRuntime(rig.api);
  render(<KeywordEditor {...props} />);
  return rig;
}

const field = () => screen.getByLabelText<HTMLInputElement>("Add keyword");
const input = (rig: Rig): KeywordInputProps => {
  const props = rig.keywordInput();
  if (!props) throw new Error("KeywordInput never rendered");
  return props;
};
const keywordsOf = (rig: Rig, id: string) => rig.catalog.getState().photos.find((p) => p.id === id)?.keywords;

const catalog = [
  photo("a", { keywords: ["dawn", "coast"] }),
  photo("b", { keywords: ["dawn", "forest"] }),
  photo("c", { keywords: ["dawn", "coast", "fog"] }),
];

describe("KeywordEditor", () => {
  it("renders nothing with no photo selected", () => {
    const rig = mount({ photos: catalog });
    expect(document.body.textContent).toBe("");
    expect(rig.keywordInput()).toBeNull();
  });

  it("is the kit's KeywordInput over the active photo's keywords", () => {
    const rig = mount({ photos: catalog, activePhotoId: "a" });
    const props = input(rig);
    expect(props.values).toEqual(["dawn", "coast"]);
    expect(props.placeholder).toBe("Add keyword…");
    expect(props.ariaLabel).toBe("Add keyword");
    expect(props.tone).toBeUndefined();
    expect(props.removeLabel?.("dawn")).toBe("Remove keyword dawn");
    expect(document.querySelector('[data-kit="Text"]')).toBeNull();
  });

  it("suggests every catalogue keyword with how many photos carry it", () => {
    const rig = mount({ photos: catalog, activePhotoId: "b" });
    expect(input(rig).suggestions).toEqual([
      { value: "dawn", count: 3 },
      { value: "coast", count: 2 },
      { value: "forest", count: 1 },
      { value: "fog", count: 1 },
    ]);
  });

  it("adds a keyword to the active photo", () => {
    const rig = mount({ photos: catalog, activePhotoId: "a" });
    act(() => input(rig).onAdd("sunrise"));
    expect(rig.calls).toEqual([["addKeyword", "a", "sunrise"]]);
    expect(input(rig).values).toEqual(["dawn", "coast", "sunrise"]);
  });

  it("removes a keyword from its chip", () => {
    const rig = mount({ photos: catalog, activePhotoId: "a" });
    fireEvent.click(screen.getByLabelText("Remove keyword dawn"));
    expect(rig.calls).toEqual([["removeKeyword", "a", "dawn"]]);
    expect(input(rig).values).toEqual(["coast"]);
  });

  it("edits the keywords every selected photo shares, with a small muted label saying so", () => {
    const rig = mount({ photos: catalog, activePhotoId: "a", selectedIds: ["a", "c"] });
    expect(input(rig).values).toEqual(["dawn", "coast"]);
    const label = document.querySelector('[data-kit="Text"]');
    expect(label?.textContent).toBe("Editing 2 photos (shared keywords)");
    expect(label?.getAttribute("data-size")).toBe("xs");
    expect(label?.getAttribute("data-tone")).toBe("muted");
    act(() => input(rig).onAdd("pier"));
    act(() => input(rig).onRemove("coast"));
    expect(rig.calls).toEqual([
      ["addKeywords", ["a", "c"], ["pier"]],
      ["removeKeywords", ["a", "c"], ["coast"]],
    ]);
    expect(keywordsOf(rig, "c")).toEqual(["dawn", "fog", "pier"]);
    expect(keywordsOf(rig, "b")).toEqual(["dawn", "forest"]);
  });

  it("focuses the field when the Library's K shortcut asks for it", () => {
    const rig = mount({ photos: catalog, activePhotoId: "a" });
    expect(document.activeElement).not.toBe(field());
    act(() => void window.dispatchEvent(new CustomEvent(rig.api.events.FOCUS_KEYWORD_INPUT)));
    expect(document.activeElement).toBe(field());
  });

  it("focuses the field as it opens when asked to", () => {
    mount({ photos: catalog, activePhotoId: "a" }, { focusOnOpen: true });
    expect(document.activeElement).toBe(field());
  });
});
