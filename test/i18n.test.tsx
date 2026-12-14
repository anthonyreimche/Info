// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Info in the interface's language (Safelight 3.2.11, #326). Its text is keyed
// by the English: the panel and the status-bar button read it through
// api.i18n, and what it registers (the panel's title) Safelight translates
// under the same key. Every locale file translates every key the extension
// shows. The camera settings core names in fixed words (exposure program,
// metering, flash and the rest) show in the language too; anything else the
// camera wrote shows as the camera wrote it.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { activate } from "../src/index";
import { InfoPanel } from "../src/InfoPanel";
import { CAMERA_SETTING_WORDS, MetadataPanel } from "../src/MetadataPanel";
import { StatusKeywords } from "../src/StatusKeywords";
import { React, initRuntime } from "../src/rt";
import type { CatalogPhoto } from "../src/safelight";
import { fakeApi, photo, type Message, type Rig } from "./support/fake-api";

interface Manifest {
  name: string;
  minAppVersion: string;
  languages: { available: string[] };
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = join(ROOT, "locales");
const manifest: Manifest = JSON.parse(readFileSync(join(ROOT, "safelight.json"), "utf8"));
const locale = (code: string): Record<string, Message> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const text = (message: Message | undefined): string => {
  if (message === undefined) throw new Error("no such message");
  return typeof message === "string" ? message : message.other;
};
const placeholders = (message: Message) => {
  const forms = typeof message === "string" ? [message] : Object.values(message);
  return [...new Set(forms.flatMap((f) => [...f.matchAll(/\{(\w+)\}/g)].map((m) => m[1])))].sort();
};

/** A photo with every metadata row filled. */
const FULL: CatalogPhoto = photo("full", {
  exif: {
    artist: "A. Reimche",
    copyright: "© 2026",
    imageDescription: "Harbour",
    cameraMake: "NIKON",
    cameraModel: "Z 8",
    bodySerial: "3001234",
    software: "Ver.02.00",
    lens: "NIKKOR Z 24-70mm f/2.8 S",
    lensSerial: "20012345",
    focalLength: 35,
    focalLength35mm: 52,
    maxAperture: 2.8,
    aperture: 4,
    shutterSpeed: "1/250",
    iso: 400,
    exposureProgram: "Aperture priority",
    exposureMode: "Auto",
    exposureCompensation: -0.7,
    rawExposureBias: 0.3,
    baselineExposure: 1.12,
    baselineShadows: 55,
    meteringMode: "Pattern",
    whiteBalance: "Auto",
    flash: "Off",
    subjectDistance: 3,
    sceneCaptureType: "Standard",
    colorSpace: "sRGB",
    dateTimeOriginal: "2026:05:01 18:42:07",
    gpsLatitude: 49.2827,
    gpsLongitude: -123.1207,
    gpsAltitude: 70,
  },
});

/** One photo per hemisphere pair. */
const HEMISPHERES = [
  [49, 123],
  [49, -123],
  [-33, 151],
  [-33, -70],
].map(([gpsLatitude, gpsLongitude], i) => photo(`gps${i}`, { exif: { gpsLatitude, gpsLongitude } }));

afterEach(cleanup);

function mount(rig: Rig, ui: ReactElement): Rig {
  initRuntime(rig.api);
  render(ui);
  return rig;
}

/** Every key Info shows: what it registers, every camera setting word, and
 *  what the panel and the status-bar button ask for with no photo, one photo
 *  with every row, each hemisphere pair, several photos selected, and the
 *  editor open. */
function shownKeys(): Set<string> {
  const keys = new Set<string>(CAMERA_SETTING_WORDS);
  const registered = fakeApi();
  activate(registered.api);
  for (const p of registered.panels) keys.add(p.title);
  keys.add(manifest.name);
  const rigs: Rig[] = [registered];
  rigs.push(mount(fakeApi(), <InfoPanel />));
  cleanup();
  rigs.push(mount(fakeApi({ photos: [FULL], activePhotoId: FULL.id }), <InfoPanel />));
  cleanup();
  for (const p of HEMISPHERES) {
    rigs.push(mount(fakeApi({ photos: [p], activePhotoId: p.id }), <MetadataPanel />));
    cleanup();
  }
  rigs.push(mount(fakeApi({ photos: HEMISPHERES, activePhotoId: "gps0", selectedIds: ["gps0", "gps1"] }), <InfoPanel />));
  cleanup();
  rigs.push(mount(fakeApi({ photos: [photo("a", { keywords: ["beach"] })], activePhotoId: "a" }), <StatusKeywords />));
  fireEvent.click(screen.getByRole("button", { name: "Keywords" }));
  for (const rig of rigs) for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Info in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("gives each count its language's plural forms", () => {
    for (const code of manifest.languages.available) {
      const forms = new Intl.PluralRules(code).resolvedOptions().pluralCategories;
      for (const [key, message] of Object.entries(locale(code))) {
        if (typeof message === "string") expect(key, `${code} ${key}`).not.toContain("{count}");
        else expect(Object.keys(message).sort(), `${code} ${key}`).toEqual([...forms].sort());
      }
    }
  });

  it("labels the metadata rows and formats their values in the language in use", () => {
    const fr = locale("fr");
    mount(fakeApi({ photos: [FULL], activePhotoId: FULL.id, language: "fr", messages: fr }), <MetadataPanel />);
    const labels = [...document.querySelectorAll("dt")].map((d) => d.textContent);
    expect(labels).toContain(text(fr["Focal length"]));
    expect(labels).not.toContain("Focal length");
    expect(screen.getByRole("heading").textContent).toBe(text(fr.Metadata));
    expect(screen.getByText(text(fr["{lat}° N, {lon}° W"]).replace("{lat}", "49.2827").replace("{lon}", "123.1207"))).toBeTruthy();
  });

  it("shows the camera's settings in the language in use, and an unknown one as the camera wrote it", () => {
    const fr = locale("fr");
    mount(fakeApi({ photos: [FULL], activePhotoId: FULL.id, language: "fr", messages: fr }), <MetadataPanel />);
    const row = (label: string) =>
      [...document.querySelectorAll("dt")].find((d) => d.textContent === text(fr[label]))?.nextElementSibling?.textContent;
    expect(row("Exp. program")).toBe(text(fr["Aperture priority"]));
    expect(row("Exp. program")).not.toBe("Aperture priority");
    expect(row("Flash")).toBe(text(fr.Off));
    expect(row("Scene")).toBe(text(fr.Standard));
    expect(row("Metering")).toBe("Pattern");
    expect(row("Colour space")).toBe("sRGB");
  });

  it("counts the photos being edited in the language in use", () => {
    const de = locale("de");
    mount(
      fakeApi({ photos: HEMISPHERES, activePhotoId: "gps0", selectedIds: ["gps0", "gps1", "gps2"], language: "de", messages: de }),
      <InfoPanel />,
    );
    const editing = de["Editing {count} photos (shared keywords)"];
    if (typeof editing === "string") throw new Error("a count needs plural forms");
    expect(screen.getByText(editing.other.replace("{count}", "3"))).toBeTruthy();
    expect(screen.getByRole("region", { name: text(de.Keywords) })).toBeTruthy();
  });

  it("labels the status-bar button in the language in use", () => {
    const zh = locale("zh-Hans");
    mount(fakeApi({ photos: [photo("a")], activePhotoId: "a", language: "zh-Hans", messages: zh }), <StatusKeywords />);
    const button = screen.getByRole("button", { name: text(zh.Keywords) });
    expect(button.title).toBe(text(zh["Add or remove this photo's keywords"]));
  });
});
