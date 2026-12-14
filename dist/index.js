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
var x = new Set(/* @__PURE__ */ "Manual.Program.Aperture priority.Shutter priority.Creative.Action.Portrait.Landscape.Average.Center-weighted.Spot.Multi-spot.Multi-segment.Partial.Daylight.Fluorescent.Tungsten.Flash.Fine weather.Cloudy.Shade.Daylight fluorescent.Day white fluorescent.Cool white fluorescent.White fluorescent.Standard light A.Standard light B.Standard light C.ISO studio tungsten.Auto.Auto bracket.Standard.Night.Uncalibrated.Auto, fired.Auto, did not fire.Off.On, fired.On, did not fire.Fired.Did not fire".split("."));
function S(e, t) {
	return e && x.has(e) ? t(e) : e;
}
function C(e) {
	return e && !/^0+$/.test(e.trim()) ? e : void 0;
}
function w() {
	let { Panel: n, Rating: r } = t.components, u = t.stores.useCatalogStore, x = u((e) => e.photos.find((t) => t.id === e.activePhotoId)), w = u((e) => e.setRating), T = t.i18n.useT(), E = x?.metadataPending ? x.id : null;
	if (e.useEffect(() => {
		t.catalog.settleSelectedPhoto(E);
	}, [E]), !x) return /* @__PURE__ */ e.createElement(n, {
		id: "Metadata",
		title: T("Metadata")
	}, /* @__PURE__ */ e.createElement("p", { className: i }, T("Select a photo")));
	let D = x.exif, O = D.gpsLatitude !== void 0 && D.gpsLongitude !== void 0, k = [
		["Filename", x.filename],
		["Artist", D.artist],
		["Copyright", D.copyright],
		["Description", D.imageDescription],
		["Camera", b(D)],
		["Body S/N", C(D.bodySerial)],
		["Software", D.software],
		["Lens", y(D)],
		["Lens S/N", C(D.lensSerial)],
		["Focal length", p(D, T)],
		["Max aperture", D.maxAperture ? `f/${D.maxAperture}` : void 0],
		["Aperture", D.aperture ? `f/${D.aperture}` : void 0],
		["Shutter", D.shutterSpeed],
		["ISO", D.iso ? `${D.iso}` : void 0],
		["Exp. program", S(D.exposureProgram, T)],
		["Exp. mode", S(D.exposureMode, T)],
		["Exp. comp.", m(D.exposureCompensation)],
		["Raw exp. bias", m(D.rawExposureBias)],
		["Camera match", h(D, T)],
		["Metering", S(D.meteringMode, T)],
		["White balance", S(D.whiteBalance, T)],
		["Flash", S(D.flash, T)],
		["Focus dist.", v(D.subjectDistance)],
		["Scene", S(D.sceneCaptureType, T)],
		["Colour space", S(D.colorSpace, T)],
		["Date", f(D.dateTimeOriginal)],
		["Location", g(D.gpsLatitude, D.gpsLongitude, T)],
		["Altitude", O ? _(D.gpsAltitude) : void 0],
		["Dimensions", x.width && x.height ? `${x.width} × ${x.height}` : void 0],
		["Size", d(x.fileSize)],
		["Type", x.mimeType || void 0]
	].filter((e) => !!e[1]);
	return /* @__PURE__ */ e.createElement(n, {
		id: "Metadata",
		title: T("Metadata")
	}, /* @__PURE__ */ e.createElement("div", { className: a }, /* @__PURE__ */ e.createElement("span", { className: c }, T("Rating")), /* @__PURE__ */ e.createElement(r, {
		value: x.rating,
		onChange: (e) => w(x.id, e),
		size: "md"
	})), /* @__PURE__ */ e.createElement("dl", { className: o }, k.map(([t, n]) => /* @__PURE__ */ e.createElement("div", {
		key: t,
		className: s
	}, /* @__PURE__ */ e.createElement("dt", { className: c }, T(t)), /* @__PURE__ */ e.createElement("dd", {
		className: l,
		title: n
	}, n)))));
}
//#endregion
//#region src/InfoPanel.tsx
var T = "safelight-info";
function E(e) {
	return `
:where(.${T}) { display: flex; flex-direction: column; }
${u(e).trim()}
`;
}
function D() {
	let { Panel: n } = t.components, i = t.i18n.useT();
	return /* @__PURE__ */ e.createElement("div", { className: T }, /* @__PURE__ */ e.createElement(O, null), /* @__PURE__ */ e.createElement(n, {
		id: "Keywords",
		title: i("Keywords")
	}, /* @__PURE__ */ e.createElement(r, null)), /* @__PURE__ */ e.createElement(w, null));
}
function O() {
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
var k = "safelight.info.status-keywords", A = "safelight-info-status-keywords";
function j() {
	return `
:where(.${A}) { display: flex; align-items: center; }
`;
}
function M() {
	let { StatusButton: n } = t.ui, { Popover: i } = t.components, a = t.stores.useCatalogStore((e) => e.activePhotoId !== null), [o, s] = e.useState(!1), c = e.useRef(null), l = t.i18n.useT();
	return a ? /* @__PURE__ */ e.createElement("div", {
		ref: c,
		className: A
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
var N = "core.info", P = "safelight.info.styles";
function F(e) {
	n(e), e.registerStylesheet({
		id: P,
		css: E(e.ui.tokens) + j()
	}), e.registerPanel({
		id: N,
		title: "Info",
		component: D,
		defaultDock: {
			module: "library",
			direction: "right",
			order: 0,
			width: 280
		}
	}), e.registerSlot({
		id: k,
		slot: "develop-photo-metadata",
		component: M
	});
}
//#endregion
export { N as PANEL_ID, P as STYLESHEET_ID, F as activate };

//# sourceMappingURL=index.js.map