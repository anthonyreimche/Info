// What activate() registers: the Info panel under core's old panel id, title
// and dock spot (so saved layouts keep it), and the stylesheet that lays it out
// with core's theme tokens.

import { describe, expect, it } from "vitest";
import { INFO_CLASS, InfoPanel } from "../src/InfoPanel";
import { EMPTY_CLASS, ROW_CLASS, VALUE_CLASS } from "../src/MetadataPanel";
import { STATUS_KEYWORDS_CLASS } from "../src/StatusKeywords";
import { PANEL_ID, STYLESHEET_ID, activate } from "../src/index";
import { fakeApi } from "./support/fake-api";

function stylesheet(): string {
  const rig = fakeApi();
  activate(rig.api);
  expect(rig.stylesheets.map((s) => s.id)).toEqual([STYLESHEET_ID]);
  return rig.stylesheets[0].css;
}

describe("activate", () => {
  it("registers exactly the Info panel, as core's core.info did", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.panels).toHaveLength(1);
    expect(rig.panels[0]).toEqual({
      id: "core.info",
      title: "Info",
      component: InfoPanel,
      defaultDock: { module: "library", direction: "right", order: 0, width: 280 },
    });
    expect(PANEL_ID).toBe("core.info");
  });

  it("registers one stylesheet for the panel's classes, coloured from the theme tokens", () => {
    const css = stylesheet();
    expect(css).toContain(`:where(.${INFO_CLASS}) { display: flex; flex-direction: column; }`);
    expect(css).toContain(`:where(.${STATUS_KEYWORDS_CLASS}) { display: flex; align-items: center; }`);
    expect(css).toContain(`:where(.${EMPTY_CLASS}) { font-size: var(--sl-text-sm); color: var(--color-text-muted); }`);
    expect(css).toContain(`:where(.${VALUE_CLASS}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: right; color: var(--color-text-secondary); }`);
  });

  it("sizes its text with core's type tokens, so Larger text reaches it without copied rules", () => {
    const css = stylesheet();
    expect(css).toContain(`:where(.${ROW_CLASS}) { display: flex; justify-content: space-between; gap: 0.5rem; font-size: var(--sl-text-sm); }`);
    expect(css).not.toMatch(/font-size: \d/);
    expect(css).not.toContain("sl-larger-text");
  });

  it("names no colour or shadow of its own", () => {
    const css = stylesheet();
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/rgba?\(|hsla?\(|box-shadow/);
  });

  it("keeps every rule at zero specificity, below any stylesheet that restyles controls", () => {
    const rules = stylesheet().split("\n").filter((line) => line.includes("safelight-"));
    expect(rules.length).toBeGreaterThan(0);
    expect(rules.filter((line) => !line.startsWith(":where("))).toEqual([]);
  });
});
