// TurboMap live feeds: NSW RFS fire danger rating + total fire ban (chip), and RFS major incidents (map layer).
// Both RFS feeds send Access-Control-Allow-Origin: *, so they work from file:// too. Last good copy is kept for offline.
(function () {
const { $, esc, map, store } = TM;
const DISTRICT = "Greater Sydney Region";   // covers Hornsby, Ku-ring-gai, Northern Beaches, Hawkesbury and Central Coast councils
const LEVEL = { "NO RATING": ["No rating", "fire-low"], "MODERATE": ["Moderate", "fire-mod"], "HIGH": ["High", "fire-high"],
  "EXTREME": ["Extreme", "fire-ext"], "CATASTROPHIC": ["Catastrophic", "fire-cat"] };
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 2 ? "just now" : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`; };

// ---------- fire danger chip ----------
async function fireDanger() {
  let rec = store.get("fdr", null);
  try {
    const r = await fetch("https://www.rfs.nsw.gov.au/feeds/fdrToban.xml", { cache: "no-store" });
    const x = new DOMParser().parseFromString(await r.text(), "text/xml");
    const d = [...x.querySelectorAll("District")].find(n => n.querySelector("Name")?.textContent.trim() === DISTRICT);
    if (d) {
      const g = s => d.querySelector(s)?.textContent.trim() || "";
      rec = { today: g("DangerLevelToday"), tomorrow: g("DangerLevelTomorrow"), banToday: g("FireBanToday"), banTomorrow: g("FireBanTomorrow"), at: Date.now() };
      store.set("fdr", rec);
    }
  } catch (e) { /* offline: keep the last copy */ }
  if (!rec) return;
  const [lab, cls] = LEVEL[rec.today.toUpperCase()] || [rec.today || "Unknown", "fire-low"];
  const chip = $("fireChip");
  chip.hidden = false;
  chip.className = "chip " + cls;
  chip.innerHTML = `${TM.svgGlyph("fire", 1.8).replace("<svg", '<svg width="14" height="14"')}${esc(lab)}${rec.banToday === "Yes" ? " · Fire ban" : ""}`;
  chip.setAttribute("aria-label", `Fire danger today: ${lab}${rec.banToday === "Yes" ? ", total fire ban" : ""}. Show details`);
  const L2 = s => (LEVEL[s.toUpperCase()] || [s])[0];
  $("firePop").innerHTML = `<h3>Fire danger: ${DISTRICT}</h3>
    <table><tr><td>Today</td><td>${esc(L2(rec.today))}${rec.banToday === "Yes" ? " · Total fire ban" : ""}</td></tr>
    <tr><td>Tomorrow</td><td>${esc(L2(rec.tomorrow))}${rec.banTomorrow === "Yes" ? " · Total fire ban" : ""}</td></tr></table>
    <p>NSW RFS, updated ${ago(rec.at)}. <a href="https://www.rfs.nsw.gov.au/fire-information/fdr-and-tobans" target="_blank" rel="noopener">Ratings</a> ·
    <a href="https://www.rfs.nsw.gov.au/fire-information/fires-near-me" target="_blank" rel="noopener">Fires near me</a></p>`;
}
function wirePop(btnId, popId) {
  const b = $(btnId), p = $(popId);
  b.addEventListener("click", () => {
    const open = p.hidden;
    document.querySelectorAll(".pop").forEach(x => x.hidden = true);
    document.querySelectorAll(".chip[aria-expanded]").forEach(x => x.setAttribute("aria-expanded", "false"));
    p.hidden = !open; b.setAttribute("aria-expanded", String(open));
  });
}
wirePop("fireChip", "firePop");

// ---------- seasonal chip ----------
const SEASONS = {
  summer: ["Summer", "Most falls here run off sandstone plateaus and are rain-fed: in summer they flow mainly in the 1–3 days after storms. Expect heat, storms and total fire bans; start early.",
    '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M3.4 12.6l1.3-1.3M11.3 4.7l1.3-1.3"/>'],
  autumn: ["Autumn", "Often the wettest stretch on the coast, so falls run more reliably after the March–June rain. Mild temperatures make it prime walking and paddling season.",
    '<path d="M3 13C3 7 7 3 13 3c0 6-4 10-10 10zM3 13l6-6"/>'],
  winter: ["Winter", "Drier and cooler, so falls may be a trickle unless there's been an east-coast low. Short days, cold water, and westerlies can make open water choppy.",
    '<path d="M8 1.5v13M2.4 4.8l11.2 6.4M2.4 11.2l11.2-6.4M6.2 2.8L8 4.4l1.8-1.6M6.2 13.2L8 11.6l1.8 1.6"/>'],
  spring: ["Spring", "Wildflower season on the sandstone heath. Falls depend on winter rain, and hazard-reduction burns can close tracks, so check park alerts.",
    '<circle cx="8" cy="8" r="2"/><path d="M8 6c0-3 0-4.5 0-4.5M8 10v4.5M6 8H1.5M10 8h4.5"/>'],
};
{
  const m = new Date().getMonth(), k = m === 11 || m <= 1 ? "summer" : m <= 4 ? "autumn" : m <= 7 ? "winter" : "spring";
  const [name, body, icon] = SEASONS[k];
  const c = $("seasonChip");
  c.innerHTML = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${icon}</svg>${name}`;
  c.setAttribute("aria-label", `${name}: seasonal notes`);
  $("seasonTitle").textContent = name + " in the Hawkesbury";
  $("seasonBody").textContent = body;
  wirePop("seasonChip", "seasonPop");
}
document.addEventListener("pointerdown", e => {
  if (e.target.closest(".pop,.chip")) return;
  document.querySelectorAll(".pop").forEach(x => x.hidden = true);
  document.querySelectorAll(".chip[aria-expanded]").forEach(x => x.setAttribute("aria-expanded", "false"));
});

// ---------- RFS major incidents layer ----------
const CAT = { "Emergency Warning": "#a8322a", "Watch and Act": "#d8641a", "Advice": "#c08a1e" };
function fields(desc) {
  const div = document.createElement("div");
  return String(desc || "").split(/<br\s*\/?>/i).map(s => { div.innerHTML = ""; div.textContent = s.replace(/<[^>]*>/g, ""); return div.textContent.trim(); })
    .filter(Boolean).map(s => { const i = s.indexOf(":"); return i > 0 ? [s.slice(0, i).trim(), s.slice(i + 1).trim()] : ["", s]; });
}
TM.builders.rfs = def => {
  const group = L.layerGroup();
  let timer = null;
  const draw = gj => {
    group.clearLayers();
    const shapes = L.geoJSON(gj, {
      style: f => ({ color: CAT[f.properties?.category] || "#8a4f1c", weight: 1.5, fillOpacity: .22 }),
      pointToLayer: (f, ll) => L.marker(ll, { keyboard: false, icon: TM.pin(CAT[f.properties?.category] || "#8a4f1c", "fire") }),
      onEachFeature: (f, lyr) => {
        const p = f.properties || {};
        lyr.bindPopup(() => `<span class="tchip alt">${esc(p.category || "Incident")}</span><h3>${esc(p.title)}</h3>
          <table class="kv">${fields(p.description).filter(([k]) => !/^ALERT LEVEL$/i.test(k)).map(([k, v]) => `<tr><td>${esc(k.charAt(0) + k.slice(1).toLowerCase())}</td><td>${esc(v)}</td></tr>`).join("")}</table>
          <div class="acts"><a class="btn pri" href="https://www.rfs.nsw.gov.au/fire-information/fires-near-me" target="_blank" rel="noopener">Fires near me</a></div>`, { maxWidth: 320 });
      },
    });
    group.addLayer(shapes);
  };
  const load = async () => {
    try {
      const r = await fetch(def.url, { cache: "no-store" });
      const gj = await r.json();
      try { localStorage.setItem("turbomap-page:rfsCache", JSON.stringify({ at: Date.now(), gj })); } catch (e) {}
      TM.counts[def.id] = gj.features.length; draw(gj);
    } catch (e) {
      const c = store.get("rfsCache", null);
      if (c) { draw(c.gj); TM.counts[def.id] = c.gj.features.length; TM.say(`Offline: showing RFS incidents from ${ago(c.at)}.`); }
      else TM.counts[def.id] = "missing";
    }
    TM.renderPanel();
  };
  group.on("add", () => { load(); timer = setInterval(load, 10 * 60000); });
  group.on("remove", () => clearInterval(timer));
  return group;
};

// ---------- NPWS park alerts and closures ----------
// Live via tools/serve.py (/api/closures) when served over http; otherwise the snapshot in layers/closures.js.
const NPWS = { "Closure": "#a8322a", "Safety warning": "#d8641a", "Bushfire": "#a8322a", "NPWS fire ban": "#8a4f1c", "Total fire ban": "#8a4f1c", "Notice": "#5d6470" };
TM.closureIndex = {};   // park guid -> [alert props], used to tint parks with whole-area closures
TM.builders.closures = def => {
  const group = L.layerGroup();
  let timer = null;
  const draw = (gj, live) => {
    group.clearLayers(); TM.closureIndex = {};
    const asOf = gj.fetched ? new Date(gj.fetched) : null;
    const stamp = asOf && !isNaN(asOf) ? `${live ? "Live from NPWS" : "Snapshot"}, ${asOf.toLocaleString("en-AU", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}` : "";
    for (const f of gj.features) {
      const p = f.properties, c = NPWS[p.type] || "#5d6470";
      for (const g of p.guids || []) (TM.closureIndex[g] ||= []).push(p);
      const html = () => `<span class="tchip${p.type === "Notice" ? "" : " alt"}">${esc(p.type)}${p.status === "Upcoming" ? " · upcoming" : ""}</span><h3>${esc(p.title)}</h3>
        <table class="kv">${[["Where", [p.park, ...p.places.filter(x => x !== p.park)].join(", ")], ["Detail", p.where], ["When", p.when]].filter(([, v]) => v).map(([k, v]) => `<tr><td>${k}</td><td>${esc(v)}</td></tr>`).join("")}</table>
        ${p.text ? `<p class="atext">${esc(p.text).replace(/\n+/g, "<br>")}</p>` : ""}
        <div class="acts"><a class="btn pri" href="${esc(p.url)}" target="_blank" rel="noopener">NPWS page</a></div>${stamp ? `<p class="srcnote">${esc(stamp)}</p>` : ""}`;
      for (const [lng, lat] of f.geometry?.coordinates || []) {
        const m = L.marker([lat, lng], { keyboard: false, opacity: p.status === "Upcoming" ? .6 : 1,
          icon: TM.pin(c, p.type === "Bushfire" || /fire ban/i.test(p.type) ? "fire" : "alert", { sq: true }), title: p.title });
        m.bindPopup(html, { maxWidth: 340 }); group.addLayer(m);
      }
    }
    TM.counts[def.id] = gj.features.length; TM.renderPanel(); TM.refreshParks?.();
  };
  const load = async () => {
    if (/^https?:/.test(location.protocol)) {
      if (/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname)) try { const r = await fetch("/api/closures", { cache: "no-store" }); if (r.ok) { draw(await r.json(), true); return; } } catch (e) {}
    }
    const snap = await TM.loadData("closures");
    if (snap) draw(snap, false); else { TM.counts[def.id] = "missing"; TM.renderPanel(); }
  };
  group.on("add", () => { load(); if (/^https?:/.test(location.protocol)) timer = setInterval(load, 60 * 60000); });
  group.on("remove", () => clearInterval(timer));
  return group;
};
// park and reserve boundaries; parks with a whole-area closure or ban are tinted
TM.builders.parks = async def => {
  const gj = await TM.loadData("parks");
  if (!gj) { TM.counts[def.id] = "missing"; return null; }
  TM.counts[def.id] = gj.features.length;
  const closed = f => (TM.closureIndex[f.properties.guid] || []).some(a => a.entire && a.status === "Active" && a.type !== "Notice");
  const lyr = L.geoJSON(gj, { interactive: false, style: f => ({ color: closed(f) ? "#a8322a" : def.color, weight: 1.6, dashArray: "6 4", opacity: .9,
    fill: closed(f), fillColor: "#a8322a", fillOpacity: .12 }) });
  TM.refreshParks = () => lyr.setStyle(f => ({ color: closed(f) ? "#a8322a" : def.color, fill: closed(f) }));
  return lyr;
};

/* live fire feed off in this copy */
})();
