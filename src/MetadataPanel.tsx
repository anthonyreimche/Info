// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import { React, api } from "./rt";
import type { SafelightAPI, UITokens } from "./safelight";

type Translate = SafelightAPI["i18n"]["t"];

export const EMPTY_CLASS = "safelight-info-empty";
export const RATING_ROW_CLASS = "safelight-info-rating";
export const LIST_CLASS = "safelight-info-fields";
export const ROW_CLASS = "safelight-info-field";
export const LABEL_CLASS = "safelight-info-label";
export const VALUE_CLASS = "safelight-info-value";

export function metadataCss(t: UITokens): string {
  return `
:where(.${EMPTY_CLASS}) { font-size: ${t.textSm}; color: ${t.textMuted}; }
:where(.${RATING_ROW_CLASS}) { margin-bottom: 0.375rem; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: ${t.textSm}; }
:where(.${LIST_CLASS} > :not(:last-child)) { margin-block-end: 0.125rem; }
:where(.${ROW_CLASS}) { display: flex; justify-content: space-between; gap: 0.5rem; font-size: ${t.textSm}; }
:where(.${LABEL_CLASS}) { flex-shrink: 0; color: ${t.textMuted}; }
:where(.${VALUE_CLASS}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: right; color: ${t.textSecondary}; }
`;
}

function formatSize(bytes: number): string {
  if (bytes >= 1 << 20) return `${(bytes / (1 << 20)).toFixed(1)} MB`;
  if (bytes >= 1 << 10) return `${Math.round(bytes / (1 << 10))} KB`;
  return `${bytes} B`;
}

function formatDate(s: string | undefined): string | undefined {
  if (!s) return undefined;
  const m = s.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}` : s;
}

function formatFocal(e: { focalLength?: number; focalLength35mm?: number }, t: Translate): string | undefined {
  if (!e.focalLength) return undefined;
  if (e.focalLength35mm && e.focalLength35mm !== e.focalLength)
    return t("{focal} mm ({equivalent} mm eq.)", { focal: e.focalLength, equivalent: e.focalLength35mm });
  return `${e.focalLength} mm`;
}

/** Stops to two decimals at most: the RAW decoder's values are 32-bit floats
 *  and cameras store compensation as fractions such as -2/3. */
function formatExposureComp(v: number | undefined): string | undefined {
  if (v === undefined) return undefined;
  const stops = Math.round(v * 100) / 100;
  if (stops === 0) return undefined;
  return `${stops > 0 ? "+" : ""}${stops} EV`;
}

function formatCameraMatch(
  e: { baselineExposure?: number | null; baselineShadows?: number | null },
  t: Translate,
): string | undefined {
  const exposure = formatExposureComp(e.baselineExposure ?? undefined);
  return exposure && e.baselineShadows ? t("{exposure}, Shadows +{shadows}", { exposure, shadows: e.baselineShadows }) : exposure;
}

/** One message per hemisphere pair: languages name the compass points their
 *  own way, and some put them before the degrees. */
function formatCoord(lat: number | undefined, lon: number | undefined, t: Translate): string | undefined {
  if (lat === undefined || lon === undefined) return undefined;
  const values = { lat: Math.abs(lat).toFixed(4), lon: Math.abs(lon).toFixed(4) };
  if (lat >= 0) return lon >= 0 ? t("{lat}° N, {lon}° E", values) : t("{lat}° N, {lon}° W", values);
  return lon >= 0 ? t("{lat}° S, {lon}° E", values) : t("{lat}° S, {lon}° W", values);
}

/** Metres to a tenth, as core reads a camera's own altitude: a track's
 *  interpolated one comes unrounded. */
function formatAltitude(v: number | undefined): string | undefined {
  if (v === undefined) return undefined;
  return `${Math.round(v * 10) / 10} m`;
}

function formatDistance(v: number | undefined): string | undefined {
  if (v === undefined) return undefined;
  if (v >= 1) return `${v} m`;
  return `${Math.round(v * 100)} cm`;
}

function formatLens(e: {
  lens?: string;
  lensMake?: string;
}): string | undefined {
  if (!e.lens) return undefined;
  if (e.lensMake && !e.lens.startsWith(e.lensMake)) return `${e.lensMake} ${e.lens}`;
  return e.lens;
}

/** Makers write their company name as the make and often repeat its first
 *  word in the model ("NIKON CORPORATION" + "NIKON D7000"). */
function formatCamera(e: { cameraMake?: string; cameraModel?: string }): string | undefined {
  const make = e.cameraMake?.trim();
  const model = e.cameraModel?.trim();
  if (!model) return make || undefined;
  if (!make) return model;
  const brand = make.split(/\s+/)[0].toLowerCase();
  if (model.split(/\s+/)[0].toLowerCase() === brand) return model;
  return `${make} ${model}`;
}

/** The fixed words core's EXIF reader names camera settings with (exposure
 *  program and mode, metering, white balance, flash, scene type, colour
 *  space): shown in the interface's language. Names such as "sRGB" or "D65",
 *  and anything else a camera wrote, show as written. */
export const CAMERA_SETTING_WORDS: readonly string[] = [
  "Manual", "Program", "Aperture priority", "Shutter priority", "Creative", "Action", "Portrait", "Landscape",
  "Average", "Center-weighted", "Spot", "Multi-spot", "Multi-segment", "Partial",
  "Daylight", "Fluorescent", "Tungsten", "Flash", "Fine weather", "Cloudy", "Shade",
  "Daylight fluorescent", "Day white fluorescent", "Cool white fluorescent", "White fluorescent",
  "Standard light A", "Standard light B", "Standard light C", "ISO studio tungsten",
  "Auto", "Auto bracket", "Standard", "Night", "Uncalibrated",
  "Auto, fired", "Auto, did not fire", "Off", "On, fired", "On, did not fire", "Fired", "Did not fire",
];

const SETTING_WORDS = new Set(CAMERA_SETTING_WORDS);

function formatSetting(v: string | undefined, t: Translate): string | undefined {
  return v && SETTING_WORDS.has(v) ? t(v) : v;
}

/** Cameras and lenses without a recorded serial write zeros in its place. */
function formatSerial(v: string | undefined): string | undefined {
  return v && !/^0+$/.test(v.trim()) ? v : undefined;
}

export function MetadataPanel() {
  const { Panel, Rating } = api.components;
  const useCatalogStore = api.stores.useCatalogStore;
  const photo = useCatalogStore((s) =>
    s.photos.find((p) => p.id === s.activePhotoId),
  );
  const setRating = useCatalogStore((s) => s.setRating);
  const t = api.i18n.useT();
  // A RAW imported from its camera preview has the preview's size until its
  // metadata is read from the whole file: read it now for the photo shown.
  const pendingId = photo?.metadataPending ? photo.id : null;
  React.useEffect(() => {
    void api.catalog.settleSelectedPhoto(pendingId);
  }, [pendingId]);
  if (!photo) {
    return (
      <Panel id="Metadata" title={t("Metadata")}>
        <p className={EMPTY_CLASS}>{t("Select a photo")}</p>
      </Panel>
    );
  }

  const e = photo.exif;
  const hasGps = e.gpsLatitude !== undefined && e.gpsLongitude !== undefined;

  const rows: [string, string | undefined][] = [
    ["Filename", photo.filename],
    ["Artist", e.artist],
    ["Copyright", e.copyright],
    ["Description", e.imageDescription],
    ["Camera", formatCamera(e)],
    ["Body S/N", formatSerial(e.bodySerial)],
    ["Software", e.software],
    ["Lens", formatLens(e)],
    ["Lens S/N", formatSerial(e.lensSerial)],
    ["Focal length", formatFocal(e, t)],
    ["Max aperture", e.maxAperture ? `f/${e.maxAperture}` : undefined],
    ["Aperture", e.aperture ? `f/${e.aperture}` : undefined],
    ["Shutter", e.shutterSpeed],
    ["ISO", e.iso ? `${e.iso}` : undefined],
    ["Exp. program", formatSetting(e.exposureProgram, t)],
    ["Exp. mode", formatSetting(e.exposureMode, t)],
    ["Exp. comp.", formatExposureComp(e.exposureCompensation)],
    ["Raw exp. bias", formatExposureComp(e.rawExposureBias)],
    ["Camera match", formatCameraMatch(e, t)],
    ["Metering", formatSetting(e.meteringMode, t)],
    ["White balance", formatSetting(e.whiteBalance, t)],
    ["Flash", formatSetting(e.flash, t)],
    ["Focus dist.", formatDistance(e.subjectDistance)],
    ["Scene", formatSetting(e.sceneCaptureType, t)],
    ["Colour space", formatSetting(e.colorSpace, t)],
    ["Date", formatDate(e.dateTimeOriginal)],
    ["Location", formatCoord(e.gpsLatitude, e.gpsLongitude, t)],
    ["Altitude", hasGps ? formatAltitude(e.gpsAltitude) : undefined],
    [
      "Dimensions",
      photo.width && photo.height
        ? `${photo.width} × ${photo.height}`
        : undefined,
    ],
    ["Size", formatSize(photo.fileSize)],
    ["Type", photo.mimeType || undefined],
  ];
  const visible = rows.filter((r): r is [string, string] => Boolean(r[1]));

  return (
    <Panel id="Metadata" title={t("Metadata")}>
      <div className={RATING_ROW_CLASS}>
        <span className={LABEL_CLASS}>{t("Rating")}</span>
        <Rating
          value={photo.rating}
          onChange={(r) => setRating(photo.id, r)}
          size="md"
        />
      </div>
      <dl className={LIST_CLASS}>
        {visible.map(([k, v]) => (
          <div key={k} className={ROW_CLASS}>
            <dt className={LABEL_CLASS}>{t(k)}</dt>
            <dd className={VALUE_CLASS} title={v}>
              {v}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
