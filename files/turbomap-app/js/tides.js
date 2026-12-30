// TurboMap conditions dialog: tides (paddling spots) + sun and moon, for any date. Times in Sydney time.
(function () {
const { $, esc } = TM;
const TZ = "Australia/Sydney";
const dlg = $("cond");
let place = null;

// ---------- Sydney time helpers ----------
const fmtT = d => d && !isNaN(d) ? d.toLocaleTimeString("en-AU", { timeZone: TZ, hour: "numeric", minute: "2-digit" }) : "–";
function tzOffsetMin(date) {   // minutes Sydney is ahead of UTC at this instant
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(date).map(x => [x.type, x.value]));
  return (Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - date.getTime()) / 60000;
}
function sydneyMidnight(ymd) {   // Date for 00:00 Sydney time on YYYY-MM-DD
  const [y, m, d] = ymd.split("-").map(Number);
  let t = Date.UTC(y, m - 1, d) - 600 * 60000;
  t = Date.UTC(y, m - 1, d) - tzOffsetMin(new Date(t)) * 60000;
  return new Date(t);
}
function todayYmd() { return new Date().toLocaleDateString("en-CA", { timeZone: TZ }); }
function shift(ymd, n) { const d = new Date(Date.UTC(...ymd.split("-").map((v, i) => i === 1 ? v - 1 : +v)) + n * 86400000); return d.toISOString().slice(0, 10); }

// ---------- tide sources ----------
const ports = () => (window.TURBO_TIDES?.ports || []).filter(p => p.selectable !== false);
function nearestPort(lat, lng) {
  let best = null, bd = Infinity;
  for (const p of ports()) { const d = L.latLng(lat, lng).distanceTo([p.lat, p.lon]); if (d < bd) { bd = d; best = p; } }
  return best ? { port: best, dist: bd } : null;
}
const normSeries = s => (s || []).map(x => Array.isArray(x) ? { t: new Date(x[0]), h: x[1] } : { t: new Date(x.t ?? x.time ?? x.date), h: x.h ?? x.height ?? x.value });
const normEvents = s => (s || []).map(x => ({ t: new Date(x.t ?? x.time ?? x.date), h: x.h ?? x.height, type: /^(h|high)/i.test(x.type ?? x.kind ?? "") ? "high" : "low" }));
async function tidesFor(lat, lng, start, end) {
  const sel = ports().find(p => p.id === $("dPort").value);
  const np = sel ? { port: sel, dist: L.latLng(lat, lng).distanceTo([sel.lat, sel.lon]) } : nearestPort(lat, lng);
  if (np && window.TurboTides?.predict) {
    const series = normSeries(TurboTides.predict(np.port, start, end, 10));
    const events = normEvents(TurboTides.extrema ? TurboTides.extrema(np.port, new Date(start - 3 * 3600e3), new Date(+end + 3 * 3600e3)) : []);
    return { series, events: events.filter(e => e.t >= start && e.t < end), src: `Predicted for ${np.port.name}, ${(np.dist / 1000).toFixed(1)} km away. This station covers ${np.port.covers || "its local reach"}. Astronomical tide only: wind, pressure and floods can shift it.`, datum: np.port.datum || window.TURBO_TIDES.reference?.datum || "" };
  }
  // fallback: Open-Meteo ocean model at the Broken Bay entrance (it snaps estuary points to the ocean anyway)
  const ymd = start.toLocaleDateString("en-CA", { timeZone: TZ });
  const key = "tm-om-" + ymd;
  let j = null; try { j = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
  if (!j) {
    const r = await fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=-33.58&longitude=151.34&hourly=sea_level_height_msl&timezone=UTC&start_date=${shift(ymd, -1)}&end_date=${shift(ymd, 1)}`);
    if (!r.ok) throw new Error("tide fetch " + r.status);
    j = await r.json(); try { sessionStorage.setItem(key, JSON.stringify(j)); } catch (e) {}
  }
  const all = j.hourly.time.map((t, i) => ({ t: new Date(t + "Z"), h: j.hourly.sea_level_height_msl[i] })).filter(x => x.h != null);
  const events = [];
  for (let i = 1; i < all.length - 1; i++) {
    const a = all[i - 1].h, b = all[i].h, c = all[i + 1].h;
    if ((b > a && b >= c) || (b < a && b <= c)) {   // parabolic refinement of the turning point
      const den = a - 2 * b + c, off = den ? 0.5 * (a - c) / den : 0;
      events.push({ t: new Date(+all[i].t + off * 3600e3), h: b - 0.25 * (a - c) * off, type: b > a ? "high" : "low" });
    }
  }
  return { series: all.filter(x => x.t >= new Date(start - 3600e3) && x.t <= new Date(+end + 3600e3)), events: events.filter(e => e.t >= start && e.t < end),
    src: "Approximate: Open-Meteo ocean model at the Broken Bay entrance (hourly). Tides up the river and creeks run later than this.", datum: "MSL", approx: true };
}

// ---------- render ----------
function tideSvg(series, events, start, end, sun) {
  const W = Math.round(Math.min(600, Math.max(300, (document.querySelector("#cond .db")?.clientWidth || 600) - 40))), H = 220, pad = { l: 34, r: 8, t: 26, b: 40 };
  if (!series.length) return "";
  const lo = Math.min(...series.map(s => s.h)), hi = Math.max(...series.map(s => s.h)), span = Math.max(hi - lo, 0.2);
  const x = t => pad.l + (t - start) / (end - start) * (W - pad.l - pad.r), y = h => pad.t + (hi - h) / span * (H - pad.t - pad.b);
  const pts = series.filter(s => s.t >= start && s.t <= end);
  const d = pts.map((s, i) => `${i ? "L" : "M"}${x(s.t).toFixed(1)},${y(s.h).toFixed(1)}`).join("");
  const night = [];
  if (sun?.sunrise && !isNaN(sun.sunrise)) night.push(`<rect x="${pad.l}" y="${pad.t}" width="${Math.max(0, x(sun.sunrise) - pad.l)}" height="${H - pad.t - pad.b}" fill="#2a1f14" opacity=".07"/>`);
  if (sun?.sunset && !isNaN(sun.sunset)) night.push(`<rect x="${x(sun.sunset)}" y="${pad.t}" width="${Math.max(0, W - pad.r - x(sun.sunset))}" height="${H - pad.t - pad.b}" fill="#2a1f14" opacity=".07"/>`);
  const hours = [0, 6, 12, 18, 24].map(h => { const t = new Date(+start + h * 3600e3); return `<text x="${x(t)}" y="${H - 6}" font-size="11" fill="#6e5c48" text-anchor="middle">${h === 24 ? "" : fmtT(t)}</text>`; }).join("");
  const ev = events.map(e => `<circle cx="${x(e.t)}" cy="${y(e.h)}" r="4" fill="${e.type === "high" ? "#2f6f9f" : "#9a7a2a"}"/>
    <text x="${x(e.t)}" y="${y(e.h) + (e.type === "high" ? -8 : 16)}" font-size="11" font-weight="600" fill="#3b2c1e" text-anchor="middle">${fmtT(e.t)}</text>`).join("");
  const now = new Date(), nowL = now >= start && now <= end ? `<line x1="${x(now)}" x2="${x(now)}" y1="${pad.t}" y2="${H - pad.b}" stroke="#a8322a" stroke-width="1.5" stroke-dasharray="3 3"/><text x="${x(now) + 4}" y="${pad.t + 10}" font-size="11" fill="#a8322a">now</text>` : "";
  return `<svg id="tideSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tide curve">${night.join("")}
    <path d="${d}L${x(end)},${H - pad.b}L${pad.l},${H - pad.b}Z" fill="#9cc3d9" opacity=".45"/><path d="${d}" fill="none" stroke="#2f6f9f" stroke-width="2"/>
    <text x="4" y="${y(hi) + 4}" font-size="11" fill="#6e5c48">${hi.toFixed(1)}m</text><text x="4" y="${y(lo) + 4}" font-size="11" fill="#6e5c48">${lo.toFixed(1)}m</text>
    ${hours}${ev}${nowL}</svg>`;
}
async function render() {
  const ymd = $("dPick").value || todayYmd();
  const start = sydneyMidnight(ymd), end = sydneyMidnight(shift(ymd, 1));
  const noon = new Date(+start + 12 * 3600e3);
  const s = window.SunCalc ? SunCalc.getTimes(noon, place.lat, place.lng) : {};
  const moon = window.SunCalc ? SunCalc.getMoonIllumination(noon) : null;
  const phase = moon ? ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"][Math.round(moon.phase * 8) % 8] : "";
  const dayLen = s.sunrise && s.sunset ? (s.sunset - s.sunrise) / 3600e3 : null;
  const sunHtml = `<h3 style="margin:16px 0 8px;font:700 15px Figtree">Sun and moon</h3><div class="events">
    <div class="ev"><b>${fmtT(s.dawn)}</b><span>First light</span></div><div class="ev"><b>${fmtT(s.sunrise)}</b><span>Sunrise</span></div>
    <div class="ev"><b>${fmtT(s.sunset)}</b><span>Sunset</span></div><div class="ev"><b>${fmtT(s.dusk)}</b><span>Last light</span></div>
    <div class="ev"><b>${dayLen ? `${Math.floor(dayLen)} h ${String(Math.round(dayLen % 1 * 60)).padStart(2, "0")}` : "–"}</b><span>Daylight</span></div>
    ${moon ? `<div class="ev"><b>${Math.round(moon.fraction * 100)}%</b><span>${phase}</span></div>` : ""}</div>`;
  const body = $("condBody");
  if (!place.tides) { body.innerHTML = sunHtml; return; }
  body.innerHTML = `<p class="empty">Loading tides…</p>` + sunHtml;
  try {
    const t = await tidesFor(place.lat, place.lng, start, end);
    if ($("dPick").value !== ymd) return;
    const evs = t.events.sort((a, b) => a.t - b.t);
    body.innerHTML = `<h3 style="margin:0 0 8px;font:700 15px Figtree">Tides</h3>${tideSvg(t.series, evs, start, end, s)}
      <div class="events">${evs.map(e => `<div class="ev ${e.type === "high" ? "hi" : "lo"}"><b>${fmtT(e.t)}</b><span>${e.type === "high" ? "High" : "Low"} · ${e.h.toFixed(2)} m</span></div>`).join("") || `<p class="empty">No turning points found for this day.</p>`}</div>
      <p class="srcnote">${esc(t.src)}${t.datum ? ` Heights relative to ${esc(t.datum)}.` : ""}</p>` + sunHtml;
  } catch (e) {
    body.innerHTML = `<p class="empty">Couldn't load tides (${esc(e.message)}). If you're offline, tides need the tide model file or a connection.</p>` + sunHtml;
  }
}
TM.openConditions = function (p) {
  place = p;
  $("condTitle").textContent = p.name + (p.tides ? ": tides and sun" : ": sun times");
  if (!$("dPick").value) $("dPick").value = todayYmd();
  const sel = $("dPort"), list = ports(), np = p.tides ? nearestPort(p.lat, p.lng) : null;
  sel.hidden = !np;
  if (np) {
    sel.innerHTML = list.map(q => `<option value="${esc(q.id)}">${esc(q.name)}${q === np.port ? " (nearest)" : ""}</option>`).join("");
    sel.value = np.port.id;
  }
  dlg.showModal(); render();
};
$("dPick").addEventListener("change", render);
$("dPort").addEventListener("change", render);
$("dPrev").addEventListener("click", () => { $("dPick").value = shift($("dPick").value || todayYmd(), -1); render(); });
$("dNext").addEventListener("click", () => { $("dPick").value = shift($("dPick").value || todayYmd(), 1); render(); });
$("dToday").addEventListener("click", () => { $("dPick").value = todayYmd(); render(); });
$("condClose").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
})();
