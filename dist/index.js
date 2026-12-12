//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/KeywordEditor.tsx
function r({ focusOnOpen: n = !1 }) {
	let { KeywordInput: r, Stack: i, Text: a } = t.ui, o = t.stores.useCatalogStore, s = o((e) => e.photos), c = o((e) => e.selectedIds), l = o((e) => e.activePhotoId), u = o((e) => e.addKeyword), d = o((e) => e.removeKeyword), f = o((e) => e.addKeywords), p = o((e) => e.removeKeywords), m = e.useRef(null), h = t.i18n.useT(), g = e.useMemo(() => c.size > 1 ? [...c] : l ? [l] : [], [c, l]), _ = e.useMemo(() => {
		let e = new Set(g);
		return s.filter((t) => e.has(t.id));
	}, [s, g]), v = e.useMemo(() => {
		if (_.length === 0) return [];
		if (_.length === 1) return _[0].keywords;
		let e = new Set(_[0].keywords);
		for (let t = 1; t < _.length; t++) {
			let n = new Set(_[t].keywords);
			for (let t of e) n.has(t) || e.delete(t);
		}
		return [...e];
	}, [_]), y = e.useMemo(() => {
		let e = /* @__PURE__ */ new Map();
		for (let t of s) for (let n of t.keywords) e.set(n, (e.get(n) ?? 0) + 1);
		return [...e].map(([e, t]) => ({
			value: e,
			count: t
		}));
	}, [s]);
	return e.useEffect(() => {
		let e = t.events.FOCUS_KEYWORD_INPUT, n = () => m.current?.focus();
		return window.addEventListener(e, n), () => window.removeEventListener(e, n);
	}, []), e.useEffect(() => {
		n && m.current?.focus();
	}, [n]), g.length === 0 ? null : /* @__PURE__ */ e.createElement(i, { gap: 4 }, g.length > 1 && /* @__PURE__ */ e.createElement(a, {
		size: "xs",
		tone: "muted"
	}, h("Editing {count} photos (shared keywords)", { count: g.length })), /* @__PURE__ */ e.createElement(r, {
		values: v,
		onAdd: (e) => {
			g.length > 1 ? f(g, [e]) : u(g[0], e);
		},
		onRemove: (e) => {
			g.length > 1 ? p(g, [e]) : d(g[0], e);
		},
		suggestions: y,
		placeholder: h("Add keyword…"),
		ariaLabel: h("Add keyword"),
		removeLabel: (e) => h("Remove keyword {keyword}", { keyword: e }),
		inputRef: m
	}));
}
//#endregion
//#region src/MetadataPanel.tsx
var i = "safelight-info-empty", a = "safelight-info-rating", o = "safelight-info-fields", s = "safelight-info-field", c = "safelight-info-label", l = "safelight-info-value";
function u(e) {
	return `
:where(.${i}) { font-size: ${e.textSm}; color: ${e.textMuted}; }
:where(.${a}) { margin-bottom: 0.375rem; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: ${e.textSm}; }
:where(.${o} > :not(:last-child)) { margin-block-end: 0.125rem; }
:where(.${s}) { display: flex; justify-content: space-between; gap: 0.5rem; font-size: ${e.textSm}; }
:where(.${c}) { flex-shrink: 0; color: ${e.textMuted}; }
:where(.${l}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: right; color: ${e.textSecondary}; }
`;
}
function d(e) {
	return e >= 1 << 20 ? `${(e / (1 << 20)).toFixed(1)} MB` : e >= 1024 ? `${Math.round(e / 1024)} KB` : `${e} B`;
}
function f(e) {
	if (!e) return;
	let t = e.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2})/);
	return t ? `${t[1]}-${t[2]}-${t[3]} ${t[4]}:${t[5]}` : e;
}
function p(e, t) {
	if (e.focalLength) return e.focalLength35mm && e.focalLength35mm !== e.focalLength ? t("{focal} mm ({equivalent} mm eq.)", {
		focal: e.focalLength,
		equivalent: e.focalLength35mm
	}) : `${e.focalLength} mm`;
}
function m(e) {
	if (e === void 0) return;
	let t = Math.round(e * 100) / 100;
	if (t !== 0) return `${t > 0 ? "+" : ""}${t} EV`;
}
function h(e, t) {
	let n = m(e.baselineExposure ?? void 0);
	return n && e.baselineShadows ? t("{exposure}, Shadows +{shadows}", {
		exposure: n,
		shadows: e.baselineShadows
	}) : n;
}
function g(e, t, n) {
	if (e === void 0 || t === void 0) return;
	let r = {
		lat: Math.abs(e).toFixed(4),
		lon: Math.abs(t).toFixed(4)
	};
	return n(e >= 0 ? t >= 0 ? "{lat}° N, {lon}° E" : "{lat}° N, {lon}° W" : t >= 0 ? "{lat}° S, {lon}° E" : "{lat}° S, {lon}° W", r);
}
function _(e) {
	if (e !== void 0) return `${Math.round(e * 10) / 10} m`;
}
function v(e) {
	if (e !== void 0) return e >= 1 ? `${e} m` : `${Math.round(e * 100)} cm`;
}
function y(e) {
	if (e.lens) return e.lensMake && !e.lens.startsWith(e.lensMake) ? `${e.lensMake} ${e.lens}` : e.lens;
}
function b(e) {
	let t = e.cameraMake?.trim(), n = e.cameraModel?.trim();
	if (!n) return t || void 0;
	if (!t) return n;
	let r = t.split(/\s+/)[0].toLowerCase();
	return n.split(/\s+/)[0].toLowerCase() === r ? n : `${t} ${n}`;
}
function x(e) {
	return e && !/^0+$/.test(e.trim()) ? e : void 0;
}
function S() {
	let { Panel: n, Rating: r } = t.components, u = t.stores.useCatalogStore, S = u((e) => e.photos.find((t) => t.id === e.activePhotoId)), C = u((e) => e.setRating), w = t.i18n.useT(), T = S?.metadataPending ? S.id : null;
	if (e.useEffect(() => {
		t.catalog.settleSelectedPhoto(T);
	}, [T]), !S) return /* @__PURE__ */ e.createElement(n, {
		id: "Metadata",
		title: w("Metadata")
	}, /* @__PURE__ */ e.createElement("p", { className: i }, w("Select a photo")));
	let E = S.exif, D = E.gpsLatitude !== void 0 && E.gpsLongitude !== void 0, O = [
		["Filename", S.filename],
		["Artist", E.artist],
		["Copyright", E.copyright],
		["Description", E.imageDescription],
		["Camera", b(E)],
		["Body S/N", x(E.bodySerial)],
		["Software", E.software],
		["Lens", y(E)],
		["Lens S/N", x(E.lensSerial)],
		["Focal length", p(E, w)],
		["Max aperture", E.maxAperture ? `f/${E.maxAperture}` : void 0],
		["Aperture", E.aperture ? `f/${E.aperture}` : void 0],
		["Shutter", E.shutterSpeed],
		["ISO", E.iso ? `${E.iso}` : void 0],
		["Program", E.exposureProgram],
		["Exp. mode", E.exposureMode],
		["Exp. comp.", m(E.exposureCompensation)],
		["Raw exp. bias", m(E.rawExposureBias)],
		["Camera match", h(E, w)],
		["Metering", E.meteringMode],
		["White balance", E.whiteBalance],
		["Flash", E.flash],
		["Focus dist.", v(E.subjectDistance)],
		["Scene", E.sceneCaptureType],
		["Colour space", E.colorSpace],
		["Date", f(E.dateTimeOriginal)],
		["Location", g(E.gpsLatitude, E.gpsLongitude, w)],
		["Altitude", D ? _(E.gpsAltitude) : void 0],
		["Dimensions", S.width && S.height ? `${S.width} × ${S.height}` : void 0],
		["Size", d(S.fileSize)],
		["Type", S.mimeType || void 0]
	].filter((e) => !!e[1]);
	return /* @__PURE__ */ e.createElement(n, {
		id: "Metadata",
		title: w("Metadata")
	}, /* @__PURE__ */ e.createElement("div", { className: a }, /* @__PURE__ */ e.createElement("span", { className: c }, w("Rating")), /* @__PURE__ */ e.createElement(r, {
		value: S.rating,
		onChange: (e) => C(S.id, e),
		size: "md"
	})), /* @__PURE__ */ e.createElement("dl", { className: o }, O.map(([t, n]) => /* @__PURE__ */ e.createElement("div", {
		key: t,
		className: s
	}, /* @__PURE__ */ e.createElement("dt", { className: c }, w(t)), /* @__PURE__ */ e.createElement("dd", {
		className: l,
		title: n
	}, n)))));
}
//#endregion
//#region src/InfoPanel.tsx
var C = "safelight-info";
function w(e) {
	return `
:where(.${C}) { display: flex; flex-direction: column; }
${u(e).trim()}
`;
}
function T() {
	let { Panel: n } = t.components, i = t.i18n.useT();
	return /* @__PURE__ */ e.createElement("div", { className: C }, /* @__PURE__ */ e.createElement(E, null), /* @__PURE__ */ e.createElement(n, {
		id: "Keywords",
		title: i("Keywords")
	}, /* @__PURE__ */ e.createElement(r, null)), /* @__PURE__ */ e.createElement(S, null));
}
function E() {
	let { Histogram: n } = t.components, r = t.stores.useCatalogStore, i = r((e) => e.activePhotoId), a = r((e) => e.photos.find((t) => t.id === e.activePhotoId)?.thumbnailUrl), o = r((e) => e.photos.find((t) => t.id === e.activePhotoId)?.rotation), s = r((e) => e.photos.find((t) => t.id === e.activePhotoId)?.exif.colorTemperature), c = r((e) => e.fileAccessNonce), [l, u] = e.useState(null), [d, f] = e.useState(0);
	return e.useEffect(() => {
		if (i) return t.events.onBroadcast((e) => {
			e.type === "edit-update" && e.payload.photoId === i && f((e) => e + 1);
		});
	}, [i]), e.useEffect(() => {
		let e = !1;
		if (!i) u(null);
		else return (async () => {
			let n = r.getState().photos.find((e) => e.id === i);
			if (!n) {
				u(null);
				return;
			}
			let a = await t.catalog.renderHistogram(n);
			e || u(a);
		})(), () => {
			e = !0;
		};
	}, [
		i,
		a,
		o,
		s,
		c,
		d
	]), /* @__PURE__ */ e.createElement(n, { data: l });
}
//#endregion
//#region src/StatusKeywords.tsx
var D = "safelight-info-status-keywords";
function O() {
	return `
:where(.${D}) { display: flex; align-items: center; }
`;
}
function k() {
	let { StatusButton: n } = t.ui, { Popover: i } = t.components, a = t.stores.useCatalogStore((e) => e.activePhotoId !== null), [o, s] = e.useState(!1), c = e.useRef(null), l = t.i18n.useT();
	return a ? /* @__PURE__ */ e.createElement("div", {
		ref: c,
		className: D
	}, /* @__PURE__ */ e.createElement(n, {
		onClick: () => s((e) => !e),
		title: l("Add or remove this photo's keywords"),
		"aria-haspopup": "dialog",
		expanded: o
	}, l("Keywords")), /* @__PURE__ */ e.createElement(i, {
		open: o,
		onClose: () => s(!1),
		ariaLabel: l("Keywords"),
		anchor: c,
		placement: "top-start"
	}, /* @__PURE__ */ e.createElement(r, { focusOnOpen: !0 }))) : null;
}
//#endregion
//#region src/index.tsx
var A = "core.info", j = "safelight.info.styles";
function M(e) {
	n(e), e.registerStylesheet({
		id: j,
		css: w(e.ui.tokens) + O()
	}), e.registerPanel({
		id: A,
		title: "Info",
		component: T,
		defaultDock: {
			module: "library",
			direction: "right",
			order: 0,
			width: 280
		}
	}), e.registerSlot({
		id: "safelight.info.status-keywords",
		slot: "develop-photo-metadata",
		component: k
	});
}
//#endregion
export { A as PANEL_ID, j as STYLESHEET_ID, M as activate };

//# sourceMappingURL=index.js.map