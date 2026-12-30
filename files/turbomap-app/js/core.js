// TurboMap core: map, layers, sidebar, popups, search. Shared namespace: window.TM
(function () {
const TM = window.TM = window.TM || {};
const R = TM.R = window.TURBO_REGISTRY;
const $ = TM.$ = id => document.getElementById(id);

const store = TM.store = {
  get(k, d) { try { const v = localStorage.getItem("turbomap-page:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("turbomap-page:" + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};
const esc = TM.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduce = TM.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
TM.builders = {};      // kind -> (def) => layer | Promise<layer>
TM.after = [];         // hooks run after boot

// ---------- toast ----------
let toastTimer;
TM.say = function (msg, err, action, ms) {
  const t = $("toast");
  $("toastMsg").textContent = msg;
  const a = $("toastAct"); a.textContent = "";
  if (action) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.textContent = action.label;
    b.onclick = () => { t.hidden = true; action.run(); };
    a.appendChild(b);
  }
  t.className = err ? "err" : ""; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, ms || (action ? 10000 : err ? 7000 : 4000));
};

// ---------- map ----------
const view = store.get("view", { c: R.center, z: R.zoom });
const map = TM.map = L.map("map", {
  preferCanvas: true, renderer: L.canvas({ tolerance: matchMedia("(pointer:coarse)").matches ? 12 : 4 }), zoomControl: true, zoomAnimation: !reduce, fadeAnimation: !reduce, markerZoomAnimation: !reduce,
}).setView(view.c, view.z);
L.control.scale({ imperial: false }).addTo(map);
map.attributionControl.setPrefix(false);
// keep popups clear of the search bar, toolbar and the phone sheet tab
const POP_W = TM.POP_W = Math.max(200, Math.min(320, innerWidth - 104));
L.Popup.mergeOptions({ maxWidth: POP_W, autoPanPaddingTopLeft: L.point(60, 76), autoPanPaddingBottomRight: L.point(12, 76) });
// deep link: index.html#at=lat,lng[,zoom][,label]  (used by paddle3d.html "Open in TurboMap")
function applyAtHash() {
  const m = /(?:^#|&)at=(-?[\d.]+),(-?[\d.]+)(?:,([\d.]+))?(?:,([^&]*))?/.exec(location.hash);
  if (!m) return;
  const ll = L.latLng(+m[1], +m[2]), z = m[3] ? Math.min(Math.max(+m[3], 3), 19) : 16;
  map.setView(ll, z);
  if (TM._atMark) map.removeLayer(TM._atMark);
  TM._atMark = L.circleMarker(ll, { radius: 9, color: "#fff", weight: 3, fillColor: "#ff5a1f", fillOpacity: 1 })
    .bindTooltip(m[4] ? decodeURIComponent(m[4]) : "Linked position", { permanent: true, direction: "top", offset: [0, -10] }).addTo(map);
}
applyAtHash();
addEventListener("hashchange", applyAtHash);
map.on("moveend", () => { const c = map.getCenter(); store.set("view", { c: [+c.lat.toFixed(5), +c.lng.toFixed(5)], z: map.getZoom() }); });
const coordsEl = $("coords");
map.on("mousemove", e => {
  const ll = e.latlng;
  coordsEl.textContent = ll.lat.toFixed(5) + ", " + ll.lng.toFixed(5) + (TM.mgaRef ? "  ·  " + TM.mgaRef(ll.lat, ll.lng) : "");
});
map.getContainer().addEventListener("mouseleave", () => coordsEl.textContent = "");

// ---------- state ----------
const state = TM.state = store.get("on", {});
for (const l of R.layers) if (l.on && l.group !== "base" && !(l.id in state)) state[l.id] = true;   // new layers get their default
if (!store.get("mig_rf1", false)) { for (const id of ["trip7", "trip8", "refugestops"]) state[id] = false; store.set("on", state); store.set("mig_rf1", true); }
const opac = TM.opac = store.get("opacity", {});
const live = TM.live = {};          // id -> leaflet layer
const counts = TM.counts = {};      // id -> number | "missing" | "loading"
const index = TM.index = [];        // search entries
const lineIdx = new Map();          // "layer|name" -> entry (lines merged by name)
TM.save = () => store.set("on", state);
TM.baseId = () => state._base || R.layers.find(l => l.on && l.group === "base").id;

// ---------- glyphs (14px monoline, white on a coloured pin) ----------
const G = TM.GLYPHS = {
  falls: '<path d="M3 3h10M5.5 3v9M8 3v6.5M10.5 3v9M3 13.5c1.7-1.2 3.3 1.2 5 0s3.3 1.2 5 0"/>',
  swim: '<circle cx="10.5" cy="4" r="1.5"/><path d="M2 10.5c2-1.5 4 1.5 6 0s4 1.5 6 0M2 13.5c2-1.5 4 1.5 6 0s4 1.5 6 0M4 8l3-3 2 2"/>',
  drop: '<path d="M8 2.2S4.2 6.8 4.2 9.6a3.8 3.8 0 0 0 7.6 0C11.8 6.8 8 2.2 8 2.2z"/>',
  tap: '<path d="M3 5h6a2 2 0 0 1 2 2v1M3 3.5v3M11 8v1"/><path d="M11 11.2s-1.2 1.4-1.2 2.2a1.2 1.2 0 0 0 2.4 0c0-.8-1.2-2.2-1.2-2.2z"/>',
  tank: '<rect x="4" y="3" width="8" height="10" rx="1.5"/><path d="M4 7h8"/>',
  ramp: '<path d="M2 11.5L13 4.5v7z"/><path d="M2 14c2-1.2 4 1.2 6 0s4 1.2 6 0"/>',
  launch: '<path d="M8 2.5v7M5 6.8l3 3 3-3"/><path d="M2 13.5c2-1.2 4 1.2 6 0s4 1.2 6 0"/>',
  kayak: '<path d="M2 9.5c4-2.6 8-2.6 12 0-4 2.6-8 2.6-12 0z"/><path d="M5 3.5l6 12"/>',
  jetty: '<path d="M2 6.5h12M4.5 6.5v7M8 6.5v7M11.5 6.5v7"/>',
  pontoon: '<rect x="2.5" y="6" width="11" height="3" rx="1"/><path d="M2 12.5c2-1.2 4 1.2 6 0s4 1.2 6 0"/>',
  ferry: '<path d="M2.5 10h11l-1.8 3H4.3zM4.8 10V6.2h6.4V10M8 6.2V3"/>',
  binoc: '<circle cx="5" cy="10.5" r="2.5"/><circle cx="11" cy="10.5" r="2.5"/><path d="M5 8V4h2v6.5M11 8V4H9v6.5"/>',
  tent: '<path d="M1.8 13.5L8 3l6.2 10.5zM8 3v10.5M6 13.5L8 9.8l2 3.7"/>',
  alert: '<path d="M8 2.2L14.2 13H1.8z"/><path d="M8 6.5v3M8 11.4v.1"/>',
  fire: '<path d="M8 1.8c.4 2.4 3.6 3.8 3.6 7.4A3.6 3.6 0 0 1 4.4 9.2c0-1.7.9-2.8 1.8-3.6.1 1.3.7 2.1 1.5 2.4C7.4 6 7.2 3.8 8 1.8z"/>',
};
const svgGlyph = (name, sw = 1.7) => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${G[name] || G.drop}</svg>`;
TM.svgGlyph = svgGlyph;
TM.pin = (color, glyph, opts = {}) => L.divIcon({
  className: "", iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -12],
  html: `<div class="pin${opts.sq ? " sq" : ""}${opts.hollow ? " hol" : ""}" style="background:${color};--c:${color}">${svgGlyph(glyph)}</div>`,
});

// ---------- canvas pins (drawn on the map canvas, not as DOM elements: smooth zooming with hundreds of pins) ----------
const sprites = {};
function sprite(color, glyph, sq, hollow) {
  const key = [color, glyph, sq, hollow].join("|");
  if (sprites[key]) return sprites[key];
  const ink = hollow ? color : "#fff";
  const shape = sq ? '<rect x="5" y="4" width="24" height="24" rx="6"' : '<circle cx="17" cy="16" r="12"';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="68" height="68" viewBox="0 0 34 34">
    <defs><filter id="d" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#000" flood-opacity=".4"/></filter></defs>
    <g filter="url(#d)">${shape} fill="${hollow ? "#fff" : color}" stroke="#fff" stroke-width="2"/></g>
    ${hollow ? (sq ? `<rect x="7.5" y="6.5" width="19" height="19" rx="4" fill="none" stroke="${color}" stroke-width="3"/>` : `<circle cx="17" cy="16" r="9.5" fill="none" stroke="${color}" stroke-width="3"/>`) : ""}
    <svg x="10" y="9" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${G[glyph] || G.drop}</svg></svg>`;
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return sprites[key] = img;
}
const CanvasPin = L.CircleMarker.extend({
  options: { radius: 13, stroke: false, fill: false, opacity: 1 },
  _updatePath() {
    const r = this._renderer, ctx = r._ctx, p = this._point, img = this.options.sprite;
    if (!r._drawing || this._empty() || !this._op) return;
    if (!img.complete || !img.naturalWidth) { img.addEventListener("load", () => this.redraw(), { once: true }); return; }
    ctx.globalAlpha = this._op; ctx.drawImage(img, p.x - 17, p.y - 16, 34, 34); ctx.globalAlpha = 1;
  },
  _op: 1,
  onAdd(map) { this._op = 1; return L.CircleMarker.prototype.onAdd.call(this, map); },   // markercluster can leave a pin hidden after a jump zoom
  setOpacity(o) { this._op = o; return this.redraw(); },
  clusterHide() { return this.setOpacity(0); },
  clusterShow() { return this.setOpacity(1); },
});
TM.canvasPin = (ll, color, glyph, opts = {}) => new CanvasPin(ll, { sprite: sprite(color, glyph, !!opts.sq, !!opts.hollow) });

// ---------- popups ----------
const LABELS = {
  _kindLabel: "Type", _access: "Access", _fee: "Fee", _flow: "Flow", fee: "Fee", charge: "Charge", reservation: "Booking",
  drinking_water: "Drinking water", toilets: "Toilets", tents: "Tents", caravans: "Caravans", fireplace: "Fireplace", bbq: "BBQ",
  shower: "Showers", capacity: "Capacity", floating: "Floating", depth: "Depth", height: "Height", ele: "Elevation",
  intermittent: "Intermittent", seasonal: "Seasonal", sac_scale: "Difficulty", trail_visibility: "Trail visibility",
  surface: "Surface", operator: "Operator", opening_hours: "Hours", description: "Notes", highway: "Path type",
  website: "Website", "contact:website": "Website", url: "Website",
  c_area: "Flat area", c_elev: "Height above sea level", c_walk: "Walk up from landing", c_climb: "Climb from landing",
  c_step: "Steepest bit", c_4g: "Vodafone 4G", c_5g: "Vodafone 5G", c_road: "Nearest road", c_park: "Land", c_flags: "Watch for",
  c_falls: "Waterfalls within 3 km walk", f_drop: "Drop", f_creek: "Creek", f_note: "Note",
  t_day: "Day", t_km: "Paddle", t_plan: "Plan", note: "Notes",
};
const ORDER = Object.keys(LABELS);
const VALUE = {
  sac_scale: { hiking: "Easy walk", mountain_hiking: "Moderate hike", demanding_mountain_hiking: "Hard hike", alpine_hiking: "Scramble", demanding_alpine_hiking: "Hard scramble", difficult_alpine_hiking: "Climbing" },
  trail_visibility: { excellent: "Excellent", good: "Good", intermediate: "Patchy", bad: "Poor", horrible: "Very poor", no: "None" },
  highway: { path: "Bush track", footway: "Footpath", track: "Fire trail / 4WD track", steps: "Steps", bridleway: "Bridleway" },
  _access: { yes: "Public", unverified: "Not confirmed in OSM" },
  _fee: { free: "Free", paid: "Paid", unknown: "Not recorded" },
  _flow: { "rain-fed": "Rain-fed: runs after rain" },
};
const human = (k, v) => VALUE[k]?.[v] ?? (v === "yes" ? "Yes" : v === "no" ? "No" : String(v).replace(/_/g, " "));
TM.title = (p, def) => p.name || p.ref_name || (p._kindLabel ? p._kindLabel : def?.name) || "Unnamed";

function popupHtml(p, ll, def) {
  const seen = new Set();
  const rows = ORDER.filter(k => p[k] != null && p[k] !== "" && !(k === "_kindLabel")).map(k => {
    const lab = LABELS[k]; if (seen.has(lab)) return ""; seen.add(lab);
    const v = p[k];
    const val = lab === "Website" ? `<a href="${esc(/^https?:/.test(v) ? v : "https://" + v)}" target="_blank" rel="noopener">${esc(String(v).replace(/^https?:\/\/(www\.)?/, "").slice(0, 40))}</a>` : esc(human(k, v));
    return `<tr><td>${esc(lab)}</td><td>${val}</td></tr>`;
  }).join("");
  const lat = ll.lat.toFixed(5), lng = ll.lng.toFixed(5);
  const chip = p._kindLabel || def?.name || "";
  const title = TM.title(p, def);
  const cond = def?.tides ? "Tides & sun" : "Sun times";
  return `<span class="tchip${def?.id === "ferry" ? " alt" : ""}">${esc(chip)}</span>
    <h3>${esc(title)}</h3>${rows ? `<table class="kv">${rows}</table>` : ""}
    <div class="acts">
      <button type="button" class="btn pri" data-act="cond" data-lat="${lat}" data-lng="${lng}" data-name="${esc(title)}" data-tides="${def?.tides ? 1 : 0}">${cond}</button>
      <a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}" target="_blank" rel="noopener">Directions</a>
      <button type="button" class="btn" data-act="copy" data-txt="${lat}, ${lng}">Copy coords</button>
      ${p._osm ? `<a class="btn" href="https://www.openstreetmap.org/${esc(p._osm)}" target="_blank" rel="noopener">OSM</a>` : ""}
      ${p._source ? `<a class="btn" href="${esc(p._source)}" target="_blank" rel="noopener">Source</a>` : ""}
      ${p._trip ? `<a class="btn" href="paddle3d.html?trip=trip${+p._trip}">3D paddle</a>` : ""}
    </div>
    <div class="coord">${lat}, ${lng}${TM.mgaRef ? " · " + esc(TM.mgaRef(ll.lat, ll.lng)) : ""}</div>`;
}
TM.popupHtml = popupHtml;
map.on("popupopen", e => {
  const el = e.popup.getElement(); if (!el) return;
  el.querySelectorAll("[data-act]").forEach(b => b.onclick = () => {
    if (b.dataset.act === "copy") {
      navigator.clipboard?.writeText(b.dataset.txt).then(() => TM.say("Coordinates copied."), () => TM.say(b.dataset.txt));
    } else if (b.dataset.act === "cond") {
      TM.openConditions?.({ lat: +b.dataset.lat, lng: +b.dataset.lng, name: b.dataset.name, tides: b.dataset.tides === "1" });
    }
  });
});

// ---------- layer builders ----------
const TRAIL = { path: "#f4eedd", footway: "#f4eedd", steps: "#e7a27a", track: "#d9b98a", bridleway: "#cfe0b6" };
const isHollow = p => p.intermittent === "yes" || p.seasonal === "yes" || p._intermittent === true || p._flow === "intermittent";
function matches(def, f) {
  const p = f.properties || {};
  const fl = def.filter;
  if (fl == null) return true;
  if (typeof fl === "string") return p._kind === fl;
  if (Array.isArray(fl)) return fl.includes(p._kind);
  return Object.entries(fl).every(([k, vals]) => vals.includes(p[k] ?? null));
}
TM.matches = matches;

function addIndex(e) { index.push(e); }
function indexLine(def, p, lyr) {
  const nm = p.name; if (!nm) return;
  const key = def.id + "|" + nm;
  let e = lineIdx.get(key);
  if (!e) {
    e = { name: nm, layer: def.id, lname: def.id === "streams" ? "Creek" : def.group === "Refuge falls trip" ? "Refuge trip" : "Track", color: def.id === "streams" ? "#5aa7d6" : "#e2c46a", line: true, lyrs: [], bounds: L.latLngBounds([]) };
    lineIdx.set(key, e); addIndex(e);
  }
  e.lyrs.push(lyr); e.bounds.extend(lyr.getBounds());
}

function buildLines(def, gj) {
  const user = !!def.user;
  const style = f => {
    const p = f.properties || {};
    if (user) return { color: def.color, weight: 4, opacity: .95 };
    if (p._style) return { weight: 2.2, opacity: .95, fillOpacity: 0, ...p._style };
    if (def.lineColor) return { color: def.lineColor, weight: def.lineWeight || 2.2, opacity: .9, dashArray: (p._intermittent || p.intermittent === "yes") ? "5 5" : null };
    const named = !!p.name;
    return { color: named ? "#e2c46a" : (TRAIL[p.highway] || "#f4eedd"), weight: named ? 3.5 : 2, opacity: named ? .95 : .8,
      dashArray: p.highway === "track" ? "6 5" : (p.highway === "steps" ? "2 4" : null) };
  };
  if (def.id === "trails") {   // keep named trails as clickable lines; merge the thousands of unnamed ones per style
    const named = [], merged = {};
    for (const f of gj.features) {
      const p = f.properties || {}, g = f.geometry; if (!g) continue;
      if (p.name) { named.push(f); continue; }
      const hw = p.highway || "path", m = merged[hw] ||= { type: "Feature", properties: { highway: hw }, geometry: { type: "MultiLineString", coordinates: [] } };
      if (g.type === "LineString") m.geometry.coordinates.push(g.coordinates);
      else if (g.type === "MultiLineString") m.geometry.coordinates.push(...g.coordinates);
    }
    const unnamed = { type: "FeatureCollection", features: Object.values(merged) };
    gj = { type: "FeatureCollection", features: named };
    var bulk = L.geoJSON(unnamed, { interactive: false, style }), bulkCase = L.geoJSON(unnamed, { interactive: false, style: f => ({ color: "#2a1f14", weight: style(f).weight + 2.5, opacity: .5 }) });
  }
  const casing = L.geoJSON(gj, { interactive: false, style: f => {
    const s = style(f); if (f.properties?._nocase) return { opacity: 0, fill: false, weight: 0 };
    return { color: "#2a1f14", weight: s.weight + 2.5, opacity: .5, fill: false };
  } });
  const main = L.geoJSON(gj, {
    style,
    onEachFeature: (f, lyr) => {
      const p = f.properties || {};
      lyr.on("click", e => { L.popup({ maxHeight: Math.round(innerHeight * 0.6) }).setLatLng(e.latlng).setContent(popupHtml(p, e.latlng, def)).openOn(map); });
      if (!user) indexLine(def, p, lyr);
    },
  });
  const g = L.layerGroup(bulk ? [bulkCase, casing, bulk, main] : [casing, main]); g._main = main;
  return g;
}

function buildPoints(def, gj) {
  const cluster = L.markerClusterGroup({
    maxClusterRadius: def.noCluster ? 0 : 40, disableClusteringAtZoom: def.noCluster ? 1 : 15, showCoverageOnHover: false, spiderfyOnMaxZoom: true, chunkedLoading: true,
    iconCreateFunction: c => L.divIcon({ className: "", iconSize: [34, 34], html: `<div class="clu" style="--c:${def.color}">${c.getChildCount()}</div>` }),
  });
  const markers = [];
  for (const f of gj.features) {
    const gm = f.geometry; if (!gm) continue;
    const ll = gm.type === "Point" ? L.latLng(gm.coordinates[1], gm.coordinates[0]) : L.geoJSON(f).getBounds().getCenter();
    const p = f.properties || (f.properties = {});
    const k = def.kinds?.[p._kind];
    p._kindLabel = k?.label || def.name.replace(/ \(.*\)$/, "").replace(/^Campsites: (\w+)/, (m, a) => a[0].toUpperCase() + a.slice(1) + " campsite");
    const m = def.label ? L.marker(ll, { icon: L.divIcon({ className: "", iconSize: [24, 24], iconAnchor: [12, 12], html: `<div class="kmlab">${esc(String(p[def.label] ?? ""))}</div>` }) })
      : TM.canvasPin(ll, k?.color || def.color, k?.glyph || def.glyph, { sq: def.shape === "sq", hollow: isHollow(p) });
    m.bindTooltip(TM.title(p, def), { direction: "top", offset: [0, -14], opacity: .95 });
    m.bindPopup(() => popupHtml(p, m.getLatLng(), def), { maxWidth: POP_W, maxHeight: Math.round(innerHeight * 0.6) });
    markers.push(m);
    const nm = p.name || p.ref_name;
    if (nm) addIndex({ name: nm, layer: def.id, lname: p._kindLabel, color: k?.color || def.color, ll, marker: m, cluster });
  }
  cluster.addLayers(markers);
  return cluster;
}

const dataCache = {};
TM.loadData = function (src) {
  if (window.TURBO_DATA?.[src]) return Promise.resolve(window.TURBO_DATA[src]);
  return dataCache[src] ||= new Promise(res => {
    const s = document.createElement("script");
    s.src = `layers/${src}.js`; s.async = true;
    s.onload = () => res(window.TURBO_DATA?.[src] || null);
    s.onerror = () => res(null);
    document.head.appendChild(s);
  });
};
TM.builders.data = async def => {
  const raw = await TM.loadData(def.source || def.id);
  if (!raw) { counts[def.id] = "missing"; return null; }
  const gj = def.filter ? { type: "FeatureCollection", features: raw.features.filter(f => matches(def, f)) } : raw;
  counts[def.id] = gj.features.length;
  return def.line ? buildLines(def, gj) : buildPoints(def, gj);
};
TM.buildUserLayer = def => buildLines({ ...def, user: true }, def.gj);

// tile error watch: if the base map keeps failing, offer a switch
let tileErr = [], tileWarned = 0;
function watchTiles(def, layer) {
  if (def.group !== "base") return;
  layer.on("tileerror", () => {
    const now = Date.now(); tileErr = tileErr.filter(t => now - t < 10000); tileErr.push(now);
    if (tileErr.length > 5 && now - tileWarned > 60000 && TM.baseId() === def.id) {
      tileWarned = now;
      const alt = def.id === "esri_imagery" ? "nsw_imagery" : "esri_imagery";
      TM.say(`${def.name} isn't responding.`, true, { label: "Switch to " + R.layers.find(l => l.id === alt).name, run: () => { state._base = alt; TM.save(); apply(); } });
    }
  });
}
TM.builders.tile = def => L.tileLayer(def.url, {
  maxZoom: def.maxZoom || 21, maxNativeZoom: def.maxNativeZoom || 19, subdomains: "abc", crossOrigin: def.offline && /^https?:/i.test(def.url) ? "anonymous" : undefined,
  attribution: def.attribution || "", opacity: opac[def.id] ?? def.opacity ?? 1, zIndex: def.overlay ? 5 : 1,
  ...(def.bounds ? { bounds: def.bounds } : {}), ...(def.minNativeZoom ? { minNativeZoom: def.minNativeZoom } : {}),
});
TM.builders.image = def => L.imageOverlay(def.url, def.bounds, { opacity: opac[def.id] ?? def.opacity ?? 1, zIndex: 6, attribution: def.attribution || "", interactive: false });
TM.builders.wms = def => {
  const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;   // first of the month: URLs stay stable, so saved tiles keep matching
  const layers = JSON.stringify([{ name: "VHA_COVERAGE_CLASS", theme: "vha_grid", visibility: true, VISIBLE_NETWORKS: "VODA,OPTUS",
    MODE: "BYDATE", DATETIMETO: today, COVERAGE_CONFIGS: "BASE,BASE_OPTUS", RENDER_AS: "PUBLIC_ACMA", STAT_SET: "SVC_DATA_AVG",
    FREQUENCIES: def.freqs, DEVICE_CAP: "" }]);
  return L.tileLayer.wms(def.url, { layers, styles: "vha_cov_tile", format: "image/png", transparent: true,
    version: "VODA,OPTUS-PUBLIC_ACMA-SVC_DATA_AVG-" + def.freqs, cache: true, renderset: "vha_grid", uppercase: true,
    maxZoom: 21, tileSize: 512, opacity: opac[def.id] ?? def.opacity ?? 0.45, zIndex: 4, attribution: def.attribution || "",
    className: def.recolor ? "rc-" + def.recolor : "" });
};

const building = {};
TM.ensure = async function (def) {
  if (live[def.id]) return live[def.id];
  if (building[def.id]) return building[def.id];
  const b = TM.builders[def.kind]; if (!b) return null;
  if (def.kind === "data" && !window.TURBO_DATA?.[def.source || def.id]) { counts[def.id] = "loading"; renderPanel(); }
  building[def.id] = Promise.resolve(b(def)).then(l => {
    if (l) { live[def.id] = l; if (def.kind === "tile") watchTiles(def, l); }
    delete building[def.id]; return l;
  });
  return building[def.id];
};
const apply = TM.apply = async function () {
  const baseId = TM.baseId();
  await Promise.all(R.layers.map(async def => {
    const want = def.group === "base" ? def.id === baseId : !!state[def.id];
    if (want) { const l = await TM.ensure(def); if (l && !map.hasLayer(l) && (def.group === "base" ? TM.baseId() === def.id : state[def.id])) l.addTo(map); }
    else if (live[def.id] && map.hasLayer(live[def.id])) map.removeLayer(live[def.id]);
  }));
  renderPanel();
};

// ---------- sidebar ----------
const groupsEl = $("groups");
const groups = [...new Set(R.layers.map(l => l.group))].filter(g => g !== "base");
const openGroups = TM.openGroups = store.get("openGroups", { Places: true, Water: true, Trails: true, ...Object.fromEntries((R.openGroups || []).map(g => [g, true])) });
const chev = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function swatch(def) {
  if (def.kind === "wms") return `<span class="sw"><s style="background:linear-gradient(90deg,${def.legend.map(x => x[0]).join(",")})"></s></span>`;
  if (def.kind === "data" && def.line) return `<span class="sw"><b style="background:${def.lineColor || "#e2c46a"}"></b></span>`;
  if (def.kind === "parks") return `<span class="sw"><s style="background:none;border-top:2px dashed ${def.color};height:0"></s></span>`;
  if (def.kind === "data" || def.kind === "rfs" || def.kind === "closures") return `<span class="sw"><i class="${def.shape === "sq" ? "sq" : ""}" style="background:${def.color}"></i></span>`;
  return `<span class="sw"></span>`;
}
function rowHtml(def) {
  const on = !!state[def.id], c = counts[def.id];
  const st = c === "loading" ? `<span class="busy">Loading</span>` : c === "missing" ? `<span class="miss">No data yet</span>` : (typeof c === "number" ? `<span class="ct">${c}</span>` : "");
  let sub = "";
  if (on && (def.kind === "tile" || def.kind === "image") && def.legend) sub += `<div class="mini">${def.legend.map(([col, l]) => `<span><i style="background:${col}"></i>${l}</span>`).join("")}</div>`;
  if (on && def.kind === "wms") sub += `<div class="mini">${def.legend.map(([col, l]) => `<span><i style="background:${col}"></i>${l}</span>`).join("")}<span><i style="background:transparent"></i>None</span></div>`;
  if (on && def.kind === "data" && def.legend) sub += `<div class="mini">${def.legend.map(([col, l]) => `<span><i style="background:${col};border-radius:2px;height:4px"></i>${esc(l)}</span>`).join("")}</div>`;
  if (on && def.kinds) sub += `<div class="mini">${Object.values(def.kinds).map(k => `<span><i style="background:${k.color}"></i>${esc(k.label)}</span>`).join("")}</div>`;
  if (on && def.id === "waterfalls") sub += `<div class="mini"><span><i class="hol" style="--c:${def.color}"></i>Hollow pin: tagged intermittent</span></div>`;
  if (on && def.id === "trails") sub += `<div class="mini"><span><i style="background:#e2c46a;border-radius:2px;height:4px"></i>Named</span><span><i style="background:#f4eedd;border-radius:2px;height:4px"></i>Unnamed</span><span><i style="background:#d9b98a;border-radius:2px;height:4px"></i>Fire trail (dashed)</span></div>`;
  if (on && (def.kind === "tile" || def.kind === "wms" || def.kind === "image") && def.group !== "base") {
    const v = opac[def.id] ?? def.opacity ?? 1;
    sub += `<label class="op">Opacity <input type="range" min="0.1" max="1" step="0.05" value="${v}" data-op="${def.id}"> <output>${Math.round(v * 100)}%</output></label>`;
  }
  return `<label class="row"><input type="checkbox" data-id="${def.id}" ${on ? "checked" : ""}>${swatch(def)}<span class="nm">${esc(def.name)}</span>${st}</label>${sub ? `<div class="sub">${sub}</div>` : ""}`;
}
function renderPanel() {
  const baseId = TM.baseId();
  $("baseSec").innerHTML = `<h2><label for="baseSel">Base map</label></h2><select id="baseSel" class="sel">${
    R.layers.filter(l => l.group === "base").map(d => `<option value="${d.id}" ${d.id === baseId ? "selected" : ""}>${esc(d.name)}</option>`).join("")}</select>`;
  const focusId = document.activeElement?.dataset?.id || document.activeElement?.dataset?.toggle;
  groupsEl.innerHTML = groups.map(g => {
    const defs = R.layers.filter(l => l.group === g);
    const on = defs.filter(d => state[d.id]).length, open = !!openGroups[g];
    const total = defs.reduce((n, d) => n + (typeof counts[d.id] === "number" && state[d.id] ? counts[d.id] : 0), 0);
    const gid = "g-" + g.replace(/\W+/g, "");
    return `<section><div class="ghead">
        <input type="checkbox" data-group="${esc(g)}" ${on === defs.length ? "checked" : ""} data-mixed="${on > 0 && on < defs.length}" aria-label="Show all ${esc(g)}">
        <button type="button" class="gbtn" data-toggle="${esc(g)}" aria-expanded="${open}" aria-controls="${gid}">
          <span class="gname">${esc(g)}</span><span class="ct">${on}/${defs.length}${total ? ` · ${total}` : ""}</span>${chev}</button></div>
      <div class="gbody" id="${gid}" ${open ? "" : "hidden"}>${(R.groupActions?.[g] || []).map((a, i) => `<button type="button" class="btn gact" data-gact="${esc(g)}|${i}">${esc(TM.actLabel ? TM.actLabel(a) : a.label)}</button>`).join("")}${
        R.groupNotes?.[g] ? `<p class="gnote">${R.groupNotes[g]}</p>` : ""}${defs.map(rowHtml).join("")}</div></section>`;
  }).join("");
  groupsEl.querySelectorAll("[data-mixed=true]").forEach(cb => cb.indeterminate = true);
  if (focusId) groupsEl.querySelector(`[data-id="${CSS.escape(focusId)}"],[data-toggle="${CSS.escape(focusId)}"]`)?.focus();
}
TM.renderPanel = renderPanel;
$("baseSec").addEventListener("change", e => { if (e.target.id === "baseSel") { state._base = e.target.value; TM.save(); apply(); } });
groupsEl.addEventListener("change", e => {
  const g = e.target.dataset.group;
  if (g != null) R.layers.filter(l => l.group === g).forEach(l => state[l.id] = e.target.checked);
  else { const id = e.target.dataset.id; if (!id) return; state[id] = e.target.checked; }
  TM.save(); renderPanel(); apply();
});
groupsEl.addEventListener("click", e => {
  const ga = e.target.closest("[data-gact]");
  if (ga) { const [g, i] = ga.dataset.gact.split("|"); const a = R.groupActions[g][+i]; TM[a.run]?.(a); return; }
  const b = e.target.closest("[data-toggle]"); if (!b) return;
  const g = b.dataset.toggle; openGroups[g] = !openGroups[g]; store.set("openGroups", openGroups); renderPanel();
});
groupsEl.addEventListener("input", e => {
  const id = e.target.dataset.op; if (!id) return;
  opac[id] = +e.target.value; store.set("opacity", opac); live[id]?.setOpacity(opac[id]);
  const o = e.target.parentElement.querySelector("output"); if (o) o.textContent = Math.round(opac[id] * 100) + "%";
});

// ---------- search (all layers, keyboard listbox) ----------
const qEl = $("q"), resEl = $("results"), searchEl = $("search");
let hits = [], active = -1, hl = null;
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function mark(name, q) {
  if (!q) return esc(name);
  const i = norm(name).indexOf(q); if (i < 0) return esc(name);
  return esc(name.slice(0, i)) + "<mark>" + esc(name.slice(i, i + q.length)) + "</mark>" + esc(name.slice(i + q.length));
}
function runSearch() {
  const q = norm(qEl.value.trim());
  if (q) {
    const words = q.split(/\s+/);
    hits = index.filter(h => { const n = norm(h.name) + " " + norm(h.lname || ""); return words.every(w => n.includes(w)); })
      .map(h => ({ h, s: norm(h.name).startsWith(q) ? 0 : norm(h.name).includes(q) ? 1 : 2 }))
      .sort((a, b) => a.s - b.s || a.h.name.localeCompare(b.h.name)).map(x => x.h);
  } else {
    const listed = new Set(R.layers.filter(l => l.list && state[l.id]).map(l => l.id));
    hits = index.filter(h => listed.has(h.layer)).sort((a, b) => a.name.localeCompare(b.name));
  }
  const seen = new Set();
  hits = hits.filter(h => { const k = h.name + "|" + h.layer + "|" + (h.ll ? h.ll.lat.toFixed(3) : ""); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 200);
  active = hits.length ? 0 : -1;
  const pending = R.layers.some(d => d.kind === "data" && counts[d.id] === "loading");
  resEl.innerHTML = (hits.length
    ? `<div class="hd">${q ? `Matches (${hits.length}${hits.length === 200 ? "+" : ""})` : `Places in visible layers (${hits.length})`}</div>` +
      hits.map((h, i) => `<div role="option" id="opt${i}" data-i="${i}" aria-selected="${i === active}"><i style="background:${h.color}"></i><span class="t">${mark(h.name, q)}</span><small>${esc(h.lname || "")}${h.line ? ` · ${h.lyrs.length} part${h.lyrs.length > 1 ? "s" : ""}` : ""}</small></div>`).join("")
    : `<p class="empty" style="padding:8px">${q ? `No places match “${esc(qEl.value.trim())}”.${pending ? " Still loading some layers…" : " Try a shorter name."}` : "Turn on a layer to list its places."}</p>`);
  qEl.setAttribute("aria-activedescendant", active >= 0 ? "opt0" : "");
}
TM.runSearch = runSearch;
function setActive(i) {
  if (!hits.length) return;
  active = (i + hits.length) % hits.length;
  resEl.querySelectorAll("[role=option]").forEach(o => o.setAttribute("aria-selected", +o.dataset.i === active));
  const el = $("opt" + active); el?.scrollIntoView({ block: "nearest" });
  qEl.setAttribute("aria-activedescendant", "opt" + active);
}
const openRes = () => { runSearch(); resEl.hidden = false; qEl.setAttribute("aria-expanded", "true"); TM.indexAll(); };
const closeRes = () => { resEl.hidden = true; qEl.setAttribute("aria-expanded", "false"); };
qEl.addEventListener("input", () => { runSearch(); resEl.hidden = false; });
qEl.addEventListener("focus", openRes);
qEl.addEventListener("keydown", e => {
  if (e.key === "ArrowDown") { e.preventDefault(); if (resEl.hidden) openRes(); else setActive(active + 1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
  else if (e.key === "Enter") { e.preventDefault(); if (active >= 0) choose(hits[active]); }
  else if (e.key === "Escape") { closeRes(); qEl.blur(); }
});
document.addEventListener("pointerdown", e => { if (!searchEl.contains(e.target)) closeRes(); });
resEl.addEventListener("mousedown", e => e.preventDefault());   // keep focus in the input
resEl.addEventListener("click", e => { const o = e.target.closest("[role=option]"); if (o) choose(hits[+o.dataset.i]); });
L.DomEvent.disableClickPropagation($("topbar")); L.DomEvent.disableScrollPropagation($("topbar"));

TM.clearHighlight = () => { if (hl) { map.removeLayer(hl); hl = null; } };
async function choose(h) {
  if (!h) return;
  closeRes(); qEl.blur();
  const def = R.layers.find(l => l.id === h.layer);
  if (def && !state[def.id]) { state[def.id] = true; TM.save(); await apply(); }
  TM.clearHighlight();
  if (h.line) {
    // whole named track: highlight every segment and fit them all
    hl = L.featureGroup(h.lyrs.flatMap(l => [
      L.polyline(l.getLatLngs(), { color: "#2a1f14", weight: 9, opacity: .55, interactive: false }),
      L.polyline(l.getLatLngs(), { color: "#ffd34d", weight: 5, opacity: 1, interactive: false }),
    ])).addTo(map);
    map.flyToBounds(h.bounds, { padding: [60, 60], duration: reduce ? 0 : .8, maxZoom: 16 });
    const km = h.lyrs.reduce((s, l) => s + TM.lineLength(l.getLatLngs()), 0) / 1000;
    TM.say(`${h.name}: ${h.lyrs.length} mapped section${h.lyrs.length > 1 ? "s" : ""}, ${km.toFixed(1)} km in total.`, false, { label: "Clear highlight", run: TM.clearHighlight });
    return;
  }
  const go = () => h.marker.openPopup();
  map.once("moveend", () => setTimeout(go, 50));   // zoom 16 is past disableClusteringAtZoom, so the pin is unclustered
  map.flyTo(h.ll, Math.max(map.getZoom(), 16), { duration: reduce ? 0 : 1 });
}
TM.lineLength = lls => {
  const flat = lls.flat ? lls.flat(3) : lls; let d = 0;
  for (let i = 1; i < flat.length; i++) d += flat[i - 1].distanceTo(flat[i]);
  return d;
};
// Build every data layer in the background so search covers layers that are switched off.
let indexing = null;
TM.indexAll = () => indexing ||= (async () => {
  for (const def of R.layers.filter(d => d.kind === "data" && !live[d.id])) {
    await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 500 }));
    await TM.ensure(def);
    if (!resEl.hidden) runSearch();
  }
  renderPanel();
})();

TM.closeSearch = closeRes;
})();
