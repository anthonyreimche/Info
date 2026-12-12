// A stand-in Safelight API over real React and zustand. The catalogue store edits
// ratings and keywords the way core's does (an added keyword a photo already
// has is skipped), and records every action called. Panel, Rating and
// Histogram are small stand-ins with core's labels. Each kit control renders a
// plain element marked with data-kit, and KeywordInput and Popover record the
// props of their latest render, so tests can see what the extension handed
// core. The host's catalogue and broadcast calls are recorded, and `broadcast`
// delivers a message to every listener as core's same-window fan-out does.

import * as React from "react";
import { create, type StoreApi as ZustandStore, type UseBoundStore } from "zustand";
import type {
  BroadcastMessage,
  CatalogPhoto,
  CatalogState,
  HistogramData,
  HistogramProps,
  KeywordInputProps,
  PanelContribution,
  PanelProps,
  PopoverProps,
  RatingProps,
  SafelightAPI,
  SlotContribution,
  StackProps,
  StatusButtonProps,
  StylesheetContribution,
  TextProps,
  UITokens,
} from "../../src/safelight";

type StoreApi<T> = UseBoundStore<ZustandStore<T>>;

export type FakeCatalogState = Pick<
  CatalogState,
  | "photos"
  | "selectedIds"
  | "activePhotoId"
  | "fileAccessNonce"
  | "setRating"
  | "addKeyword"
  | "removeKeyword"
  | "addKeywords"
  | "removeKeywords"
>;

type Tokens = Pick<UITokens, "textMuted" | "textSecondary" | "textSm">;

export const TOKENS: Tokens = {
  textMuted: "var(--color-text-muted)",
  textSecondary: "var(--color-text-secondary)",
  textSm: "var(--sl-text-sm)",
};

export type CatalogCall =
  | ["setRating", string, number]
  | ["addKeyword", string, string]
  | ["removeKeyword", string, string]
  | ["addKeywords", string[], string[]]
  | ["removeKeywords", string[], string[]];

export interface Rig {
  api: SafelightAPI;
  catalog: StoreApi<FakeCatalogState>;
  /** Every catalogue store action called, in order. */
  calls: CatalogCall[];
  /** Every id passed to `catalog.settleSelectedPhoto`, in order. */
  settled: (string | null)[];
  /** Every photo passed to `catalog.renderHistogram`, in order. */
  rendered: CatalogPhoto[];
  /** The `data` of each Histogram render, in order. */
  histograms: (HistogramData | null)[];
  panels: PanelContribution[];
  stylesheets: StylesheetContribution[];
  slots: SlotContribution[];
  /** The props of the latest KeywordInput render, or null before one. */
  keywordInput(): KeywordInputProps | null;
  /** The props of the latest Popover render, or null before one. */
  popover(): PopoverProps | null;
  broadcast(message: BroadcastMessage): void;
  /** How many onBroadcast listeners are subscribed now. */
  listenerCount(): number;
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

/** A locale file's message: text, or a plural message of one text per plural
 *  category, picked by `count` as core picks it. */
export type Message = string | ({ other: string } & Partial<Record<Intl.LDMLPluralRule, string>>);

type Values = Readonly<Record<string, string | number>>;

/** Fills `{name}` placeholders the way core does. */
function format(message: Message, values: Values | undefined, language: string): string {
  const count = values?.count;
  const text =
    typeof message === "string"
      ? message
      : typeof count === "number"
        ? (message[new Intl.PluralRules(language).select(count)] ?? message.other)
        : message.other;
  return text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));
}

/** A photo with `id`, a JPEG of 6000 × 4000 and no EXIF, unless `extra` says
 *  otherwise. */
export function photo(id: string, extra: Partial<CatalogPhoto> = {}): CatalogPhoto {
  return {
    id,
    filename: `${id}.jpg`,
    relPath: `${id}.jpg`,
    folder: "",
    directoryHandle: null,
    fileHandle: null,
    thumbnailBlob: null,
    thumbnailUrl: `blob:${id}`,
    width: 6000,
    height: 4000,
    fileSize: 5 * (1 << 20),
    mimeType: "image/jpeg",
    rating: 0,
    colorLabel: "none",
    flag: "none",
    rotation: 0,
    keywords: [],
    dateCreated: 0,
    dateImported: 0,
    exif: {},
    ...extra,
  };
}

/** A histogram whose luma names the photo it was rendered for. */
export function histogramOf(p: CatalogPhoto): HistogramData {
  const bins = new Uint32Array([p.id.length]);
  return { r: bins, g: bins, b: bins, luma: bins };
}

function Panel({ title, children }: PanelProps) {
  return React.createElement(
    "section",
    { "aria-label": title },
    React.createElement("h3", null, title),
    children,
  );
}

function Rating({ value, onChange }: RatingProps) {
  return React.createElement(
    "div",
    { role: "group", "aria-label": `Rating: ${value} of 5 stars` },
    [1, 2, 3, 4, 5].map((star) =>
      React.createElement(
        "button",
        {
          key: star,
          "aria-label": `${star} star${star === 1 ? "" : "s"}`,
          onClick: () => onChange?.(value === star ? 0 : star),
        },
        star <= value ? "★" : "☆",
      ),
    ),
  );
}

function Text({ tone = "primary", size = "sm", children }: TextProps) {
  return React.createElement("span", { "data-kit": "Text", "data-tone": tone, "data-size": size }, children);
}

function Stack({ gap, children }: StackProps) {
  return React.createElement("div", { "data-kit": "Stack", "data-gap": gap }, children);
}

function StatusButton({ pressed, expanded, type = "button", ...rest }: StatusButtonProps) {
  return React.createElement("button", {
    ...rest,
    type,
    "aria-pressed": pressed,
    "aria-expanded": expanded,
    "data-kit": "StatusButton",
  });
}

export function fakeApi({
  photos = [],
  activePhotoId = null,
  selectedIds = activePhotoId ? [activePhotoId] : [],
  histogram = async (p: CatalogPhoto) => histogramOf(p),
  language = "en",
  messages = {},
}: {
  photos?: CatalogPhoto[];
  activePhotoId?: string | null;
  selectedIds?: string[];
  histogram?: (p: CatalogPhoto) => Promise<HistogramData | null>;
  language?: string;
  messages?: Record<string, Message>;
} = {}): Rig {
  const asked = new Set<string>();
  const t = (key: string, values?: Values): string => {
    asked.add(key);
    return format(messages[key] ?? key, values, messages[key] === undefined ? "en" : language);
  };
  const calls: CatalogCall[] = [];
  const settled: (string | null)[] = [];
  const rendered: CatalogPhoto[] = [];
  const histograms: (HistogramData | null)[] = [];
  const panels: PanelContribution[] = [];
  const stylesheets: StylesheetContribution[] = [];
  const slots: SlotContribution[] = [];
  const listeners = new Set<(message: BroadcastMessage) => void>();
  let keywordInput: KeywordInputProps | null = null;
  let popover: PopoverProps | null = null;

  const catalog = create<FakeCatalogState>()((set) => {
    const commit = (ids: string[], edit: (p: CatalogPhoto) => CatalogPhoto) => {
      const hit = new Set(ids);
      set((s) => ({ photos: s.photos.map((p) => (hit.has(p.id) ? edit(p) : p)) }));
      return Promise.resolve();
    };
    return {
      photos,
      selectedIds: new Set(selectedIds),
      activePhotoId,
      fileAccessNonce: 0,
      setRating: (id, rating) => {
        calls.push(["setRating", id, rating]);
        return commit([id], (p) => ({ ...p, rating }));
      },
      addKeyword: (id, keyword) => {
        calls.push(["addKeyword", id, keyword]);
        return commit([id], (p) => ({
          ...p,
          keywords: p.keywords.includes(keyword) ? p.keywords : [...p.keywords, keyword],
        }));
      },
      removeKeyword: (id, keyword) => {
        calls.push(["removeKeyword", id, keyword]);
        return commit([id], (p) => ({ ...p, keywords: p.keywords.filter((k) => k !== keyword) }));
      },
      addKeywords: (ids, keywords) => {
        calls.push(["addKeywords", ids, keywords]);
        return commit(ids, (p) => {
          const toAdd = keywords.filter((k) => !p.keywords.includes(k));
          return toAdd.length > 0 ? { ...p, keywords: [...p.keywords, ...toAdd] } : p;
        });
      },
      removeKeywords: (ids, keywords) => {
        calls.push(["removeKeywords", ids, keywords]);
        const remove = new Set(keywords);
        return commit(ids, (p) => ({ ...p, keywords: p.keywords.filter((k) => !remove.has(k)) }));
      },
    };
  });

  function Histogram({ data }: HistogramProps) {
    histograms.push(data);
    return React.createElement("canvas", { "aria-label": "Histogram" });
  }

  function KeywordInput(props: KeywordInputProps) {
    keywordInput = props;
    const { values, onRemove, removeLabel, placeholder, ariaLabel, tone, inputRef } = props;
    return React.createElement(
      "div",
      { "data-kit": "KeywordInput" },
      values.map((k) =>
        React.createElement(
          "span",
          { key: k, "data-kit": "Badge", "data-tone": tone },
          React.createElement("span", { "data-part": "label" }, k),
          React.createElement("button", { type: "button", onClick: () => onRemove(k), "aria-label": removeLabel?.(k) }, "×"),
        ),
      ),
      React.createElement("input", { ref: inputRef, placeholder, "aria-label": ariaLabel ?? placeholder }),
    );
  }

  function Popover(props: PopoverProps) {
    popover = props;
    if (!props.open) return null;
    return React.createElement(
      "div",
      { role: "dialog", "aria-label": props.ariaLabel, "data-kit": "Popover" },
      props.children,
    );
  }

  const members = {
    version: 1,
    extensionId: "safelight.info",
    react: React,
    registerPanel: (c: PanelContribution) => void panels.push(c),
    registerStylesheet: (c: StylesheetContribution) => void stylesheets.push(c),
    registerSlot: (c: SlotContribution) => void slots.push(c),
    ui: { tokens: TOKENS, Text, Stack, StatusButton, KeywordInput },
    components: { Panel, Histogram, Rating, Popover },
    stores: { useCatalogStore: catalog },
    catalog: {
      settleSelectedPhoto: async (id: string | null) => void settled.push(id),
      renderHistogram: (p: CatalogPhoto) => {
        rendered.push(p);
        return histogram(p);
      },
    },
    events: {
      onBroadcast: (handler: (message: BroadcastMessage) => void) => {
        listeners.add(handler);
        return () => void listeners.delete(handler);
      },
      FOCUS_KEYWORD_INPUT: "sl-focus-keyword-input",
    },
    i18n: {
      t,
      useT: () => t,
      language: () => language,
      useLanguage: () => language,
      onChange: () => () => {},
    },
  };

  return {
    // Only the members the extension touches exist; the rest of the API stays absent.
    api: members as unknown as SafelightAPI,
    catalog,
    calls,
    settled,
    rendered,
    histograms,
    panels,
    stylesheets,
    slots,
    keywordInput: () => keywordInput,
    popover: () => popover,
    broadcast: (message) => {
      for (const l of [...listeners]) l(message);
    },
    listenerCount: () => listeners.size,
    asked,
  };
}
