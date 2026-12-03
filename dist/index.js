//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/KeywordEditor.tsx
function r({ focusOnOpen: n = !1 }) {
	let { KeywordInput: r, Stack: i, Text: a } = t.ui, o = t.stores.useCatalogStore, s = o((e) => e.photos), c = o((e) => e.selectedIds), l = o((e) => e.activePhotoId), u = o((e) => e.addKeyword), d = o((e) => e.removeKeyword), f = o((e) => e.addKeywords), p = o((e) => e.removeKeywords), m = e.useRef(null), h = e.useMemo(() => c.size > 1 ? [...c] : l ? [l] : [], [c, l]), g = e.useMemo(() => {
		let e = new Set(h);
		return s.filter((t) => e.has(t.id));
	}, [s, h]), _ = e.useMemo(() => {
		if (g.length === 0) return [];
		if (g.length === 1) return g[0].keywords;
		let e = new Set(g[0].keywords);
		for (let t = 1; t < g.length; t++) {
			let n = new Set(g[t].keywords);
			for (let t of e) n.has(t) || e.delete(t);
		}
		return [...e];
	}, [g]), v = e.useMemo(() => {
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
	}, [n]), h.length === 0 ? null : /* @__PURE__ */ e.createElement(i, { gap: 4 }, h.length > 1 && /* @__PURE__ */ e.createElement(a, {
		size: "xs",
		tone: "muted"
	}, "Editing ", h.length, " photos (shared keywords)"), /* @__PURE__ */ e.createElement(r, {
		values: _,
		onAdd: (e) => {
			h.length > 1 ? f(h, [e]) : u(h[0], e);
		},
		onRemove: (e) => {
			h.length > 1 ? p(h, [e]) : d(h[0], e);
		},
		suggestions: v,
		placeholder: "Add keyword…",
		ariaLabel: "Add keyword",
		removeLabel: (e) => `Remove keyword ${e}`,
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
function p(e) {
	if (e.focalLength) return e.focalLength35mm && e.focalLength35mm !== e.focalLength ? `${e.focalLength} mm (${e.focalLength35mm} mm eq.)` : `${e.focalLength} mm`;
}
function m(e) {
	if (e === void 0) return;
	let t = Math.round(e * 100) / 100;
	if (t !== 0) return `${t > 0 ? "+" : ""}${t} EV`;
}
function h(e) {
	let t = m(e.baselineExposure ?? void 0);
	return t && e.baselineShadows ? `${t}, Shadows +${e.baselineShadows}` : t;
}
function g(e, t) {
	if (e === void 0 || t === void 0) return;
	let n = e >= 0 ? "N" : "S", r = t >= 0 ? "E" : "W";
	return `${Math.abs(e).toFixed(4)}° ${n}, ${Math.abs(t).toFixed(4)}° ${r}`;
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
	let { Panel: n, Rating: r } = t.components, u = t.stores.useCatalogStore, S = u((e) => e.photos.find((t) => t.id === e.activePhotoId)), C = u((e) => e.setRating), w = S?.metadataPending ? S.id : null;
	if (e.useEffect(() => {
		t.catalog.settleSelectedPhoto(w);
	}, [w]), !S) return /* @__PURE__ */ e.createElement(n, { title: "Metadata" }, /* @__PURE__ */ e.createElement("p", { className: i }, "Select a photo"));
	let T = S.exif, E = T.gpsLatitude !== void 0 && T.gpsLongitude !== void 0, D = [
		["Filename", S.filename],
		["Artist", T.artist],
		["Copyright", T.copyright],
		["Description", T.imageDescription],
		["Camera", b(T)],
		["Body S/N", x(T.bodySerial)],
		["Software", T.software],
		["Lens", y(T)],
		["Lens S/N", x(T.lensSerial)],
		["Focal length", p(T)],
		["Max aperture", T.maxAperture ? `f/${T.maxAperture}` : void 0],
		["Aperture", T.aperture ? `f/${T.aperture}` : void 0],
		["Shutter", T.shutterSpeed],
		["ISO", T.iso ? `${T.iso}` : void 0],
		["Program", T.exposureProgram],
		["Exp. mode", T.exposureMode],
		["Exp. comp.", m(T.exposureCompensation)],
		["Raw exp. bias", m(T.rawExposureBias)],
		["Camera match", h(T)],
		["Metering", T.meteringMode],
		["White balance", T.whiteBalance],
		["Flash", T.flash],
		["Focus dist.", v(T.subjectDistance)],
		["Scene", T.sceneCaptureType],
		["Colour space", T.colorSpace],
		["Date", f(T.dateTimeOriginal)],
		["Location", g(T.gpsLatitude, T.gpsLongitude)],
		["Altitude", E ? _(T.gpsAltitude) : void 0],
		["Dimensions", S.width && S.height ? `${S.width} × ${S.height}` : void 0],
		["Size", d(S.fileSize)],
		["Type", S.mimeType || void 0]
	].filter((e) => !!e[1]);
	return /* @__PURE__ */ e.createElement(n, { title: "Metadata" }, /* @__PURE__ */ e.createElement("div", { className: a }, /* @__PURE__ */ e.createElement("span", { className: c }, "Rating"), /* @__PURE__ */ e.createElement(r, {
		value: S.rating,
		onChange: (e) => C(S.id, e),
		size: "md"
	})), /* @__PURE__ */ e.createElement("dl", { className: o }, D.map(([t, n]) => /* @__PURE__ */ e.createElement("div", {
		key: t,
		className: s
	}, /* @__PURE__ */ e.createElement("dt", { className: c }, t), /* @__PURE__ */ e.createElement("dd", {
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
	let { Panel: n } = t.components;
	return /* @__PURE__ */ e.createElement("div", { className: C }, /* @__PURE__ */ e.createElement(E, null), /* @__PURE__ */ e.createElement(n, { title: "Keywords" }, /* @__PURE__ */ e.createElement(r, null)), /* @__PURE__ */ e.createElement(S, null));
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
	let { StatusButton: n } = t.ui, { Popover: i } = t.components, a = t.stores.useCatalogStore((e) => e.activePhotoId !== null), [o, s] = e.useState(!1), c = e.useRef(null);
	return a ? /* @__PURE__ */ e.createElement("div", {
		ref: c,
		className: D
	}, /* @__PURE__ */ e.createElement(n, {
		onClick: () => s((e) => !e),
		title: "Add or remove this photo's keywords",
		"aria-haspopup": "dialog",
		expanded: o
	}, "Keywords"), /* @__PURE__ */ e.createElement(i, {
		open: o,
		onClose: () => s(!1),
		ariaLabel: "Keywords",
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