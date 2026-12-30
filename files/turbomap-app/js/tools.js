// TurboMap tools: MGA grid refs, measure, route stats + elevation profile, GPX export, GPS, print, offline.
(function () {
const { $, esc, map, store, R } = TM;

// ---------- MGA2020 zone 56 (UTM on GRS80; GDA2020 ~ WGS84 to <1 m for map use) ----------
const a = 6378137, f = 1 / 298.257222101, k0 = 0.9996, e2 = f * (2 - f), ep2 = e2 / (1 - e2), lon0 = 153 * Math.PI / 180;
const e4 = e2 * e2, e6 = e4 * e2, rad = Math.PI / 180;
function toMGA(lat, lon) {
  const p = lat * rad, l = lon * rad, s = Math.sin(p), c = Math.cos(p), t = Math.tan(p);
  const N = a / Math.sqrt(1 - e2 * s * s), T = t * t, C = ep2 * c * c, A = (l - lon0) * c;
  const M = a * ((1 - e2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * p - (3 * e2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * p)
    + (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * p) - (35 * e6 / 3072) * Math.sin(6 * p));
  const E = k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5 / 120) + 500000;
  const No = k0 * (M + N * t * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6 / 720)) + 10000000;
  return [E, No];
}
function fromMGA(E, No) {
  const M = (No - 10000000) / k0, mu = M / (a * (1 - e2 / 4 - 3 * e4 / 64 - 5 * e6 / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const p1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu)
    + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
  const s = Math.sin(p1), c = Math.cos(p1), t = Math.tan(p1);
  const N1 = a / Math.sqrt(1 - e2 * s * s), T1 = t * t, C1 = ep2 * c * c, R1 = a * (1 - e2) / (1 - e2 * s * s) ** 1.5, D = (E - 500000) / (N1 * k0);
  const lat = p1 - (N1 * t / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ep2) * D ** 4 / 24
    + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * ep2 - 3 * C1 * C1) * D ** 6 / 720);
  const lon = lon0 + (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * ep2 + 24 * T1 * T1) * D ** 5 / 120) / c;
  return [lat / rad, lon / rad];
}
TM.toMGA = toMGA; TM.fromMGA = fromMGA;
// e.g. "MGA56 334512E 6281234N · GR 345 812"
TM.mgaRef = (lat, lon) => {
  const [E, N] = toMGA(lat, lon);
  const gr = String(Math.floor(E / 100) % 1000).padStart(3, "0") + " " + String(Math.floor(N / 100) % 1000).padStart(3, "0");
  return `MGA56 ${Math.round(E)}E ${Math.round(N)}N · GR ${gr}`;
};

// grid layer: 1 km lines from zoom 13, 10 km from zoom 9, labelled at the edges
TM.builders.grid = () => {
  const g = L.layerGroup();
  const draw = () => {
    g.clearLayers();
    const z = map.getZoom(); if (z < 9) return;
    const step = z >= 13 ? 1000 : 10000, b = map.getBounds().pad(0.1);
    const pts = [b.getSouthWest(), b.getNorthEast(), b.getNorthWest(), b.getSouthEast()].map(p => toMGA(p.lat, p.lng));
    const minE = Math.floor(Math.min(...pts.map(p => p[0])) / step) * step, maxE = Math.ceil(Math.max(...pts.map(p => p[0])) / step) * step;
    const minN = Math.floor(Math.min(...pts.map(p => p[1])) / step) * step, maxN = Math.ceil(Math.max(...pts.map(p => p[1])) / step) * step;
    if ((maxE - minE) / step > 80 || (maxN - minN) / step > 80) return;
    const st = { color: "#fff", weight: 1, opacity: .55, interactive: false };
    const vb = map.getBounds(), lbl = (ll, txt) => L.marker(ll, { interactive: false, keyboard: false,
      icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<span class="gridlbl">${txt}</span>` }) });
    const fmt = v => step === 1000 ? String(Math.floor(v / 1000) % 100).padStart(2, "0") : String(Math.floor(v / 1000));
    for (let E = minE; E <= maxE; E += step) {
      const line = []; for (let N = minN; N <= maxN; N += (maxN - minN) / 8) line.push(fromMGA(E, N));
      g.addLayer(L.polyline(line, st));
      const [la, lo] = fromMGA(E, toMGA(vb.getNorth(), vb.getCenter().lng)[1]);
      g.addLayer(lbl([vb.getNorth() - (vb.getNorth() - vb.getSouth()) * 0.02, lo], fmt(E)));
    }
    for (let N = minN; N <= maxN; N += step) {
      const line = []; for (let E = minE; E <= maxE; E += (maxE - minE) / 8) line.push(fromMGA(E, N));
      g.addLayer(L.polyline(line, st));
      const [la] = fromMGA(toMGA(vb.getCenter().lat, vb.getWest())[0], N);
      g.addLayer(lbl([la, vb.getWest() + (vb.getEast() - vb.getWest()) * 0.01], fmt(N)));
    }
  };
  g.on("add", () => { map.on("moveend", draw); draw(); });
  g.on("remove", () => map.off("moveend", draw));
  return g;
};

// ---------- geometry helpers ----------
// All LineString coordinates in a GeoJSON as [lat, lng, ele?], parts joined in file order.
TM.lineCoords = gj => {
  const out = [];
  const walk = g => {
    if (!g) return;
    if (g.type === "LineString") g.coordinates.forEach(c => out.push([c[1], c[0], c[2]]));
    else if (g.type === "MultiLineString") g.coordinates.forEach(l => l.forEach(c => out.push([c[1], c[0], c[2]])));
    else if (g.type === "GeometryCollection") g.geometries.forEach(walk);
  };
  (gj.features || [gj]).forEach(f => walk(f.geometry || f));
  return out;
};
const hav = (p, q) => L.latLng(p[0], p[1]).distanceTo(L.latLng(q[0], q[1]));

// Resample a line to at most n points, evenly by distance (keeps the elevation API cheap).
function resample(pts, n) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hav(pts[i - 1], pts[i]));
  const total = cum[cum.length - 1]; if (total === 0) return { pts: [pts[0]], cum: [0], total };
  const step = Math.max(total / (n - 1), 15), out = [], oc = [];
  let j = 0;
  for (let d = 0; d <= total + 1e-6; d += step) {
    while (j < cum.length - 2 && cum[j + 1] < d) j++;
    const seg = cum[j + 1] - cum[j] || 1, t = Math.min(1, Math.max(0, (d - cum[j]) / seg));
    const p = pts[j], q = pts[j + 1];
    out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] != null && q[2] != null ? p[2] + (q[2] - p[2]) * t : undefined]); oc.push(d);
  }
  return { pts: out, cum: oc, total };
}
const elevCache = store.get("elevCache", {});
async function elevations(pts) {
  const key = p => p[0].toFixed(4) + "," + p[1].toFixed(4);
  const need = [...new Set(pts.map(key).filter(k => elevCache[k] == null))];
  for (let i = 0; i < need.length; i += 100) {
    const chunk = need.slice(i, i + 100);
    const lat = chunk.map(k => k.split(",")[0]).join(","), lon = chunk.map(k => k.split(",")[1]).join(",");
    const r = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`);
    if (!r.ok) throw new Error("elevation " + r.status);
    const j = await r.json(); chunk.forEach((k, n) => elevCache[k] = j.elevation[n]);
  }
  const keys = Object.keys(elevCache); if (keys.length > 4000) keys.slice(0, keys.length - 4000).forEach(k => delete elevCache[k]);
  store.set("elevCache", elevCache);
  return pts.map(p => elevCache[key(p)]);
}

// ---------- route panel ----------
let routeLine = null, hoverDot = null, current = null;
function fmtTime(h) { const m = Math.round(h * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`; }
TM.showRoute = async function (pts, name, opts = {}) {
  if (!pts || pts.length < 2) { TM.say("That layer has no line to measure.", true); return; }
  current = { pts, name, opts };
  $("routeTitle").textContent = name;
  $("routeSave").hidden = !opts.measured;
  $("route").hidden = false;
  if (routeLine) map.removeLayer(routeLine);
  routeLine = opts.measured ? null : L.polyline(pts.map(p => [p[0], p[1]]), { color: "#ffd34d", weight: 5, opacity: .9, interactive: false }).addTo(map);
  const rs = resample(pts, 200);
  const hasEle = pts.every(p => p[2] != null && isFinite(p[2]));
  $("routeStats").innerHTML = `<div><b>${(rs.total / 1000).toFixed(2)} km</b><span>Distance</span></div><div><b>…</b><span>Climb</span></div>`;
  $("routeNote").textContent = hasEle ? "Elevation from the file." : "Reading the LiDAR heights…";
  let ele;
  try { ele = hasEle ? rs.pts.map(p => p[2]) : await elevations(rs.pts); }
  catch (e) { $("routeNote").textContent = "This copy only holds heights around Refuge Bay. Distance only."; drawProfile(rs, null); return; }
  if (current?.pts !== pts) return;
  // climb with a 3 m hysteresis so DEM noise doesn't inflate it
  let up = 0, down = 0, ref = ele[0];
  for (const e of ele) { if (e - ref >= 3) { up += e - ref; ref = e; } else if (ref - e >= 3) { down += ref - e; ref = e; } }
  const km = rs.total / 1000;
  const naismith = km / 5 + up / 600;   // 5 km/h + 1 h per 600 m of ascent
  $("routeStats").innerHTML = [
    [`${km.toFixed(2)} km`, "Distance"], [`${Math.round(up)} m`, "Climb"], [`${Math.round(down)} m`, "Descent"],
    [`${Math.round(Math.min(...ele))}–${Math.round(Math.max(...ele))} m`, "Elevation range"], [fmtTime(naismith), "Walking time (Naismith)"],
  ].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
  $("routeNote").textContent = (hasEle ? "Elevation from the file. " : "Elevation: from the LiDAR heights, one every 12 m. ") +
    "Time = 5 km/h plus 1 h per 600 m climbed, no breaks.";
  drawProfile(rs, ele);
};
function drawProfile(rs, ele) {
  const svg = $("prof"), W = svg.clientWidth || 600, H = 120, pad = { l: 36, r: 8, t: 8, b: 18 };
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  if (!ele) { svg.innerHTML = ""; return; }
  const lo = Math.min(...ele), hi = Math.max(...ele), span = Math.max(hi - lo, 20);
  const x = d => pad.l + d / rs.total * (W - pad.l - pad.r), y = e => H - pad.b - (e - lo) / span * (H - pad.t - pad.b);
  const d = rs.cum.map((c, i) => `${i ? "L" : "M"}${x(c).toFixed(1)},${y(ele[i]).toFixed(1)}`).join("");
  svg.innerHTML = `<path d="${d}L${x(rs.total)},${H - pad.b}L${pad.l},${H - pad.b}Z" fill="#b9c9a0" opacity=".6"/>
    <path d="${d}" fill="none" stroke="#4f5f38" stroke-width="2"/>
    <text x="4" y="${y(hi) + 4}" font-size="11" fill="#6e5c48">${Math.round(hi)} m</text>
    <text x="4" y="${H - pad.b}" font-size="11" fill="#6e5c48">${Math.round(lo)} m</text>
    <text x="${W - pad.r}" y="${H - 4}" font-size="11" fill="#6e5c48" text-anchor="end">${(rs.total / 1000).toFixed(1)} km</text>
    <line id="profCur" y1="${pad.t}" y2="${H - pad.b}" stroke="#4a3624" stroke-width="1" visibility="hidden"/>`;
  const move = ev => {
    const r = svg.getBoundingClientRect(), px = (ev.touches?.[0] || ev).clientX - r.left;
    const dist = Math.max(0, Math.min(rs.total, (px * W / r.width - pad.l) / (W - pad.l - pad.r) * rs.total));
    let i = rs.cum.findIndex(c => c >= dist); if (i < 0) i = rs.cum.length - 1;
    const cur = svg.querySelector("#profCur"); cur.setAttribute("x1", x(rs.cum[i])); cur.setAttribute("x2", x(rs.cum[i])); cur.setAttribute("visibility", "visible");
    const p = rs.pts[i];
    if (!hoverDot) hoverDot = L.circleMarker([p[0], p[1]], { radius: 7, color: "#fff", weight: 3, fillColor: "#4a3624", fillOpacity: 1, interactive: false }).addTo(map);
    else hoverDot.setLatLng([p[0], p[1]]);
    svg.setAttribute("aria-label", `Elevation profile. ${(dist / 1000).toFixed(2)} km: ${Math.round(ele[i])} m`);
  };
  svg.onpointermove = move; svg.ontouchmove = move;
  svg.onpointerleave = () => { if (hoverDot) { map.removeLayer(hoverDot); hoverDot = null; } svg.querySelector("#profCur")?.setAttribute("visibility", "hidden"); };
}
function closeRoute() {
  $("route").hidden = true; current = null;
  if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
  if (hoverDot) { map.removeLayer(hoverDot); hoverDot = null; }
  if (measuring) stopMeasure(true);
}
TM.closeRoute = closeRoute;
$("routeClose").addEventListener("click", closeRoute);
L.DomEvent.disableClickPropagation($("route")); L.DomEvent.disableScrollPropagation($("route"));
function toGpx(pts, name) {
  const x = s => String(s).replace(/[<&>"]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;", '"': "&quot;" }[c]));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="TurboMap" xmlns="http://www.topografix.com/GPX/1/1">\n<trk><name>${x(name)}</name><trkseg>\n` +
    pts.map(p => `<trkpt lat="${p[0].toFixed(6)}" lon="${p[1].toFixed(6)}">${p[2] != null && isFinite(p[2]) ? `<ele>${(+p[2]).toFixed(1)}</ele>` : ""}</trkpt>`).join("\n") +
    `\n</trkseg></trk>\n</gpx>\n`;
}
$("routeGpx").addEventListener("click", () => {
  if (!current) return;
  const blob = new Blob([toGpx(current.pts, current.name)], { type: "application/gpx+xml" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = current.name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") + ".gpx";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});
$("routeSave").addEventListener("click", () => {
  if (!current) return;
  const gj = { type: "FeatureCollection", features: [{ type: "Feature", properties: { name: current.name },
    geometry: { type: "LineString", coordinates: current.pts.map(p => [p[1], p[0]]) } }] };
  TM.addUserLayer(gj, current.name);
  stopMeasure(true); $("routeSave").hidden = true;
});

// ---------- measure tool ----------
let measuring = false, mPts = [], mLine = null, mGroup = null, mCount = 0;
function redrawMeasure() {
  mLine.setLatLngs(mPts.map(m => m.getLatLng()));
  const d = TM.lineLength(mLine.getLatLngs());
  TM.say(mPts.length < 2 ? "Click the map to add points." : `${(d / 1000).toFixed(2)} km. Double-click or press Enter to finish, Esc to cancel.`, false,
    mPts.length >= 2 ? { label: "Finish", run: finishMeasure } : null);
}
function addPoint(ll) {
  const m = L.marker(ll, { draggable: true, keyboard: false, icon: L.divIcon({ className: "", iconSize: [12, 12], html: '<div class="mvtx"></div>' }) }).addTo(mGroup);
  m.on("drag", redrawMeasure); m.on("contextmenu", () => { mGroup.removeLayer(m); mPts = mPts.filter(x => x !== m); redrawMeasure(); });
  mPts.push(m); redrawMeasure();
}
function startMeasure() {
  measuring = true; mPts = []; mGroup = L.layerGroup().addTo(map);
  mLine = L.polyline([], { color: "#ffd34d", weight: 4, dashArray: "8 6", interactive: false }).addTo(mGroup);
  map.doubleClickZoom.disable(); map.getContainer().style.cursor = "crosshair";
  map.on("click", onMapClick); map.on("dblclick", finishMeasure);
  tools.measure.setAttribute("aria-pressed", "true");
  TM.say("Click the map to add points. Drag a point to move it, right-click to remove it.");
}
function onMapClick(e) { addPoint(e.latlng); }
function finishMeasure() {
  if (mPts.length < 2) return;
  const pts = mPts.map(m => [m.getLatLng().lat, m.getLatLng().lng]);
  map.off("click", onMapClick); map.off("dblclick", finishMeasure);
  map.getContainer().style.cursor = ""; setTimeout(() => map.doubleClickZoom.enable(), 300);
  mPts.forEach(m => m.dragging.disable());
  $("toast").hidden = true;
  TM.showRoute(pts, `Measured route ${++mCount}`, { measured: true });
}
function stopMeasure(clear) {
  measuring = false; map.off("click", onMapClick); map.off("dblclick", finishMeasure);
  map.getContainer().style.cursor = ""; map.doubleClickZoom.enable();
  if (clear && mGroup) { map.removeLayer(mGroup); mGroup = null; }
  tools.measure.setAttribute("aria-pressed", "false");
}

// ---------- progress along the Refuge paddle route (outbound line) ----------
function routeProgress(ll) {
  const f = window.TURBO_DATA?.refugetrip?.features.find(f => f.properties._kind === "route"); if (!f || !TM.state.rf_route) return "";
  const pts = f.geometry.coordinates.map(([lo, la]) => L.latLng(la, lo));
  let best = Infinity, at = 0, run = 0;
  for (let i = 0; i < pts.length; i++) { const d = ll.distanceTo(pts[i]); if (d < best) { best = d; at = run; } if (i + 1 < pts.length) run += pts[i].distanceTo(pts[i + 1]); }
  const km = v => (v / 1000).toFixed(1);
  if (best > 300) return `${km(best)} km off the Refuge route`;
  return `${km(at)} km along the route`;
}

// ---------- GPS ----------
let gps = null, gpsAcc = null, gpsFirst = true;
function toggleGps() {
  if (gps) { map.stopLocate(); map.removeLayer(gps); map.removeLayer(gpsAcc); gps = gpsAcc = null; tools.gps.setAttribute("aria-pressed", "false"); return; }
  gpsFirst = true; tools.gps.setAttribute("aria-pressed", "true");
  map.locate({ watch: true, enableHighAccuracy: true, maximumAge: 5000 });
  TM.say("Finding your location…");
}
map.on("locationfound", e => {
  if (!gps) {
    gpsAcc = L.circle(e.latlng, { radius: e.accuracy, color: "#2f6fd8", weight: 1, fillOpacity: .12, interactive: false }).addTo(map);
    gps = L.marker(e.latlng, { keyboard: false, icon: L.divIcon({ className: "", iconSize: [18, 18], html: '<div class="gpsdot"></div>' }) }).addTo(map);
    gps.bindPopup(() => { const ll = gps.getLatLng(), pr = routeProgress(ll);
      return `<h3>You are here</h3>${pr ? `<p style="margin:4px 0;font-weight:600">${esc(pr)}</p>` : ""}<div class="coord">${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}<br>${esc(TM.mgaRef(ll.lat, ll.lng))}</div>`; });
  } else { gps.setLatLng(e.latlng); gpsAcc.setLatLng(e.latlng).setRadius(e.accuracy); }
  if (gpsFirst) { gpsFirst = false; map.setView(e.latlng, Math.max(map.getZoom(), 15)); $("toast").hidden = true; const pr = routeProgress(e.latlng); if (pr) TM.say(pr, false, null, 8000); }
});
map.on("locationerror", e => {
  tools.gps.setAttribute("aria-pressed", "false"); map.stopLocate(); gps = null;
  TM.say(location.protocol === "file:" ? "Location isn't available when the page is opened as a file. Use the local server (tools/serve.py) or the hosted copy." : "Couldn't get your location: " + e.message, true);
});

// ---------- print ----------
function doPrint() {
  const c = map.getCenter();
  $("printTitle").textContent = "TurboMap · " + R.layers.find(l => l.id === TM.baseId()).name;
  $("printMeta").textContent = `${new Date().toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })} · centre ${c.lat.toFixed(4)}, ${c.lng.toFixed(4)} · ${TM.mgaRef(c.lat, c.lng)}`;
  window.print();
}
matchMedia("print").addEventListener("change", () => setTimeout(() => map.invalidateSize(), 50));

// ---------- offline ----------
const canSW = false && "serviceWorker" in navigator && /^https?:$/.test(location.protocol);
if (canSW) navigator.serviceWorker.register("sw.js").catch(e => console.warn("SW", e));
function tileList(def, bounds, z0, z1) {
  const out = [];
  for (let z = z0; z <= z1; z++) {
    const nw = map.project(bounds.getNorthWest(), z).divideBy(256).floor(), se = map.project(bounds.getSouthEast(), z).divideBy(256).floor();
    for (let x = nw.x; x <= se.x; x++) for (let y = nw.y; y <= se.y; y++)
      out.push(L.Util.template(def.url, { z, x, y, s: "a" }));
  }
  return out;
}
async function saveOffline() {
  if (!canSW) { TM.say("Offline maps need the page served over http. Run python3 tools/serve.py and open http://localhost:8765, or use the hosted copy.", true); return; }
  const def = R.layers.find(l => l.id === TM.baseId());
  if (!def.offline) { TM.say(`Offline saving works with NSW satellite and NSW topo. Switch the base map first.`, true); return; }
  const z0 = Math.max(map.getZoom() - 1, 10), z1 = Math.min(map.getZoom() + 3, def.maxNativeZoom || 17);
  const urls = tileList(def, map.getBounds(), z0, z1);
  if (urls.length > 4000) { TM.say(`That's ${urls.length} tiles. Zoom in to a smaller area first (limit 4000).`, true); return; }
  TM.say(`Save ${urls.length} ${def.name} tiles for this view (zoom ${z0}–${z1}), plus all place data?`, false, { label: "Save", run: async () => {
    const cache = await caches.open("tm-tiles-v1");
    let done = 0, fail = 0;
    const q = urls.slice();
    const worker = async () => { while (q.length) { const u = q.shift(); try { if (!(await cache.match(u))) { const r = await fetch(u, { mode: "cors" }); if (r.ok) await cache.put(u, r); else fail++; } } catch (e) { fail++; } if (++done % 50 === 0) TM.say(`Saving offline: ${done}/${urls.length}…`); } };
    await Promise.all(Array.from({ length: 6 }, worker));
    // also make sure every data layer is cached by the service worker
    await Promise.all(R.layers.filter(d => d.kind === "data").map(d => fetch(`layers/${d.source || d.id}.js`).catch(() => {})));
    TM.say(`Saved ${done - fail} tiles${fail ? ` (${fail} failed)` : ""}. This area now works offline.`);
  } });
}

// ---------- trip group actions (registry groupActions) ----------
TM.openUrl = a => window.open(a.url, "_blank");
TM.zoomTrip = a => { map.fitBounds(a.bounds, { paddingTopLeft: [20, 76], paddingBottomRight: [20, 76] }); if (matchMedia("(max-width:760px)").matches) document.getElementById("toggle").click(); };
function tileKeys(bounds, z0, z1, into) {
  const b = L.latLngBounds(bounds);
  for (let z = z0; z <= z1; z++) {
    const nw = map.project(b.getNorthWest(), z).divideBy(256).floor(), se = map.project(b.getSouthEast(), z).divideBy(256).floor();
    for (let x = nw.x; x <= se.x; x++) for (let y = nw.y; y <= se.y; y++) into.add(`${z}/${x}/${y}`);
  }
}
TM.actLabel = a => {
  if (a.run !== "saveTrip") return a.label;
  const t = store.get("tripSaved", null);
  return t ? `✓ Saved for offline · ${new Date(t).toLocaleString("en-AU", { weekday: "short", hour: "numeric", minute: "2-digit" })} (tap to refresh)` : a.label;
};
TM.toggleCov = () => { if (matchMedia("(max-width:760px)").matches && document.getElementById("side").classList.contains("open")) document.getElementById("toggle").click(); const on = !TM.state.voda4g; TM.state.voda4g = on; TM.save(); TM.apply(); TM.say(on ? "Vodafone 4G coverage on." : "Coverage off."); };
// WMS (512 px) coverage tile URLs for a box, without needing the layer on screen
async function covUrls(id, bounds, z0, z1) {
  const def = R.layers.find(l => l.id === id); const lyr = await TM.ensure(def); if (!lyr) return [];
  const was = map.hasLayer(lyr); if (!was) { lyr.setOpacity(0); lyr.addTo(map); }
  const out = [], b = L.latLngBounds(bounds);
  for (let z = z0; z <= z1; z++) {
    const nw = map.project(b.getNorthWest(), z).divideBy(512).floor(), se = map.project(b.getSouthEast(), z).divideBy(512).floor();
    for (let x = nw.x; x <= se.x; x++) for (let y = nw.y; y <= se.y; y++) { const c = L.point(x, y); c.z = z; out.push(lyr.getTileUrl(c)); }
  }
  if (!was) { map.removeLayer(lyr); lyr.setOpacity(TM.opac[id] ?? def.opacity ?? 0.45); }
  return out;
}
TM.saveTrip = async a => {
  if (!canSW) { TM.say("Offline saving needs the hosted copy (https) or tools/serve.py.", true); return; }
  if (TM._saving) { TM.say("Already saving the trip…"); return; }
  const keys = new Set();
  for (const ar of a.areas) tileKeys(ar.bounds, ar.z[0], ar.z[1], keys);
  // a strip of zoom 17-18 tiles along the paddle route
  const raw = await TM.loadData("refugetrip");
  for (const f of raw?.features || []) if (f.properties._kind === "route")
    for (const [lo, la] of f.geometry.coordinates) tileKeys([[la - 0.0012, lo - 0.0014], [la + 0.0012, lo + 0.0014]], 17, 18, keys);
  const imagery = R.layers.find(l => l.id === "nsw_imagery"), topo = R.layers.find(l => l.id === "nsw_topo"), slope = R.layers.find(l => l.id === "slope");
  const urls = [];
  for (const k of keys) {
    const [z, x, y] = k.split("/").map(Number);
    urls.push(L.Util.template(imagery.url, { z, x, y }));
    if (z <= 16) urls.push(L.Util.template(topo.url, { z, x, y }));
    if (z >= 11 && z <= 16) urls.push(L.Util.template(slope.url, { z, x, y }));
  }
  const extra = ["layers/refugetrip.js", "layers/img/refuge_lidar.png", "layers/refuge.js", "layers/refugestops.js", "paddle3d.html",
    "trips3d/index.js", "trips3d/trip8.js", "prints/refuge_falls_A4.pdf", "https://unpkg.com/three@0.170.0/build/three.module.js"];
  const cov = [];
  for (const id of ["voda4g", "voda5g"]) cov.push(...await covUrls(id, a.areas[0].bounds, 12, 16));
  urls.push(...cov);
  TM.say(`Save the whole Refuge trip for offline? About ${urls.length} map tiles (satellite to zoom 20 at the camp) phone coverage, the 3D paddle and the PDF.`, false, { label: "Save", run: async () => {
    TM._saving = true;
    try { await navigator.storage?.persist?.(); } catch (e) {}
    const trip = await caches.open("tm-trip-v1");
    const get = (u, opt, ms) => fetch(u, { ...opt, signal: AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined });
    const tiles = await caches.open("tm-tiles-v1");
    let done = 0, fail = 0; const q = urls.slice(), total = urls.length;
    const worker = async () => { while (q.length) { const u = q.shift();
      try { if (/^https?:/.test(u)) { if (!(await tiles.match(u))) { const cv = u.includes("vodafone"); const r = await get(u, { mode: cv ? "no-cors" : "cors" }, cv ? 8000 : 15000); if (r.ok || (cv && r.type === "opaque")) await tiles.put(u, r); else fail++; } }
            else if (!(await trip.match(u))) { const r = await get(u, {}, 15000); if (r.ok) await trip.put(u, r); else if (r.status !== 404) fail++; } } catch (e) { fail++; }
      if (++done % 50 === 0) TM.say(`Saving the trip offline: ${done}/${total}…`, false, null, 60000); } };
    await Promise.all(Array.from({ length: 6 }, worker));
    await Promise.all([...extra, ...R.layers.filter(d => d.kind === "data").map(d => `layers/${d.source || d.id}.js`)].map(u =>
      get(u, {}, 30000).then(r => r.ok ? trip.put(u, r) : fail++).catch(() => fail++)));
    TM._saving = false;
    if (fail < 20) store.set("tripSaved", Date.now());
    TM.renderPanel();
    TM.say(fail ? `Saved, but ${fail} items failed. Tap Save again on better signal to fill the gaps.` : `Saved: the Refuge trip now works with no signal (${done} tiles).`, !!fail, null, 8000);
  } });
};

// ---------- toolbar control ----------
const ICON = {
  measure: '<path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  gps: '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2"/>',
  print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  offline: '<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
const tools = {};
const Ctl = L.Control.extend({ options: { position: "topleft" }, onAdd() {
  const d = L.DomUtil.create("div", "leaflet-bar tools");
  [["measure", "Measure a route", () => measuring ? (stopMeasure(true), TM.say("Measuring cancelled.")) : startMeasure()],
   ["gps", "Show my location", toggleGps], ["print", "Print this map", doPrint], ["offline", "Save this area for offline use", saveOffline]]
    .forEach(([k, label, fn]) => {
      const b = L.DomUtil.create("button", "", d); b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
      if (k === "measure" || k === "gps") b.setAttribute("aria-pressed", "false");
      b.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
      b.onclick = fn; tools[k] = b;
    });
  L.DomEvent.disableClickPropagation(d);
  return d;
} });
new Ctl().addTo(map);

document.addEventListener("keydown", e => {
  if (!measuring) return;
  if (e.key === "Enter") finishMeasure();
  if (e.key === "Escape") { stopMeasure(true); TM.say("Measuring cancelled."); }
});
TM.isMeasuring = () => measuring;
})();
