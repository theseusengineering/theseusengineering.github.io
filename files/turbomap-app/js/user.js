// TurboMap: your imported layers, the import box, file drop, and the AllTrails panel.
(function () {
const { $, esc, map, store, R } = TM;
const userLive = TM.userLive = {};
let userDefs = store.get("user", []);
const palette = ["#c2703d", "#8a3fbf", "#2f7fd8", "#a8322a", "#3f8f5a", "#b0862e"];

function persist(quiet) {
  const ok = store.set("user", userDefs);
  if (!ok && !quiet) TM.say("Couldn't save your layers: browser storage is full. They'll be gone after a reload.", true);
  return ok;
}
// shrink a track before storing it: 6 dp (~0.1 m), elevation to 0.1 m, drop per-point times/extensions
function compact(gj) {
  const r = c => typeof c[0] === "number" ? c.slice(0, 3).map((v, i) => i < 2 ? Math.round(v * 1e6) / 1e6 : Math.round(v * 10) / 10) : c.map(r);
  return { type: "FeatureCollection", features: gj.features.filter(f => f.geometry).map(f => {
    const { coordinateProperties, ...props } = f.properties || {};
    return { type: "Feature", properties: props, geometry: f.geometry.type === "GeometryCollection"
      ? { type: "GeometryCollection", geometries: f.geometry.geometries.map(g => ({ type: g.type, coordinates: r(g.coordinates) })) }
      : { type: f.geometry.type, coordinates: r(f.geometry.coordinates) } };
  }) };
}
function build(def) {
  const lyr = TM.buildUserLayer(def);
  userLive[def.id] = lyr;
  if (def.hidden !== true) lyr.addTo(map);
  return lyr;
}
function render() {
  $("userlist").innerHTML = userDefs.map(d => `<div class="ul">
    <input type="checkbox" data-u="${d.id}" ${d.hidden ? "" : "checked"} aria-label="Show ${esc(d.name)}">
    <input type="color" value="${esc(d.color)}" data-c="${d.id}" aria-label="Colour of ${esc(d.name)}">
    <button type="button" class="nmb" data-z="${d.id}" title="Zoom to ${esc(d.name)}">${esc(d.name)}</button>
    <button type="button" class="ibtn" data-s="${d.id}" aria-label="Distance, climb and profile for ${esc(d.name)}" title="Route stats">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18l5-7 4 4 3-5 6 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>
    <button type="button" class="ibtn" data-r="${d.id}" aria-label="Remove ${esc(d.name)}">✕</button></div>`).join("");
  $("userEmpty").firstChild.textContent = userDefs.length ? "Add more: drop a file on the map, or " : "Drop a GPX, KML or GeoJSON file on the map, or ";
}
TM.addUserLayer = function (gj, name) {
  if (!gj?.features?.length) throw new Error("no features");
  gj = compact(gj);
  if (!gj.features.length) throw new Error("no features");
  const def = { id: "u" + Date.now() + Math.random().toString(36).slice(2, 6), name, color: palette[userDefs.length % palette.length], gj };
  userDefs.push(def);
  const saved = persist(true);
  const lyr = build(def); render();
  const b = lyr.getBounds?.();
  let msg = `Added "${name}" to Your layers.`;
  if (b?.isValid()) {
    if (!L.latLngBounds(R.bbox).intersects(b)) msg += " It's outside TurboMap's area, so only the track itself will show.";
    map.fitBounds(b, { padding: [40, 40] });
  }
  if (!saved) msg += " Browser storage is full, so it will be gone after a reload. Remove an old layer, or keep the file.";
  TM.say(msg, !saved);
  return def;
};
$("userlist").addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const id = t.dataset.z || t.dataset.r || t.dataset.s;
  const d = userDefs.find(x => x.id === id), lyr = userLive[id];
  if (t.dataset.z) { const b = lyr.getBounds(); if (b.isValid()) map.fitBounds(b, { padding: [40, 40] }); }
  if (t.dataset.s) TM.showRoute?.(TM.lineCoords(d.gj), d.name, { userId: id });
  if (t.dataset.r) { map.removeLayer(lyr); delete userLive[id]; userDefs = userDefs.filter(x => x.id !== id); persist(); render(); }
});
$("userlist").addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.u) { const d = userDefs.find(x => x.id === t.dataset.u); d.hidden = !t.checked; persist(); t.checked ? userLive[d.id].addTo(map) : map.removeLayer(userLive[d.id]); }
  if (t.dataset.c) {
    const d = userDefs.find(x => x.id === t.dataset.c); d.color = t.value; persist();
    map.removeLayer(userLive[d.id]); build(d);
  }
});

// ---------- parsing ----------
function parseTrack(text, hint = "") {
  const t = text.trim();
  const xml = () => new DOMParser().parseFromString(t, "text/xml");
  if (/\.gpx$/i.test(hint) || /<gpx[\s>]/i.test(t)) return toGeoJSON.gpx(xml());
  if (/\.kml$/i.test(hint) || /<kml[\s>]/i.test(t)) return toGeoJSON.kml(xml());
  const j = JSON.parse(t);
  return j.type === "FeatureCollection" ? j : j.type === "Feature" ? { type: "FeatureCollection", features: [j] }
    : { type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: j }] };
}
const trackName = (gj, fallback) => gj.features?.find(f => f.properties?.name)?.properties.name || fallback;
TM.parseTrack = parseTrack;

async function readFiles(files) {
  for (const f of files) {
    try {
      const gj = parseTrack(await f.text(), f.name);
      TM.addUserLayer(gj, trackName(gj, f.name.replace(/\.[^.]+$/, "")));
    } catch (err) { TM.say(`Couldn't read ${f.name}. Use a GPX, KML or GeoJSON file.`, true); }
  }
  $("file").value = "";   // so the same file can be chosen again
}
$("chooseBtn").addEventListener("click", () => $("file").click());
$("file").addEventListener("change", e => readFiles([...e.target.files]));
const mapEl = $("map");
["dragover", "dragenter"].forEach(ev => mapEl.addEventListener(ev, e => { e.preventDefault(); mapEl.style.outline = "3px solid var(--moss)"; mapEl.style.outlineOffset = "-3px"; }));
["dragleave", "drop"].forEach(ev => mapEl.addEventListener(ev, () => mapEl.style.outline = ""));
mapEl.addEventListener("drop", e => { e.preventDefault(); readFiles([...e.dataTransfer.files]); });

// ---------- import box: AllTrails link -> official embed; pasted GPX/KML/GeoJSON -> overlay ----------
const impIn = $("impIn");
function allTrailsEmbed(text) {
  const src = text.match(/src=["']([^"']+alltrails\.com\/widget[^"']+)["']/i);   // pasted <iframe> code
  if (src) return src[1].replace(/&amp;/g, "&");
  let u; try { u = new URL(text.trim()); } catch (e) { return null; }
  if (!/(^|\.)alltrails\.com$/i.test(u.hostname)) return null;
  if (u.pathname.startsWith("/widget/")) return u.href;
  const m = u.pathname.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:explore\/)?trail\/(.+?)\/?$/i);
  return m ? `https://www.alltrails.com/widget/trail/${m[1]}?u=m` : "unsupported";
}
let embedTimer;
function showEmbed(src) {
  const slug = new URL(src).pathname.split("/").pop();
  $("embedTitle").textContent = slug.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const page = src.replace("/widget/", "/").replace(/\?.*$/, "");
  $("embedOpen").href = page;
  const wait = $("embedWait"), fr = $("embedFrame");
  wait.hidden = false; wait.textContent = "Loading the AllTrails map…";
  fr.style.visibility = "hidden";
  fr.onload = () => { if (fr.src !== "about:blank") { clearTimeout(embedTimer); wait.hidden = true; fr.style.visibility = ""; } };
  clearTimeout(embedTimer);
  embedTimer = setTimeout(() => {
    wait.innerHTML = `AllTrails didn't load here. It sometimes blocks embeds.<br><br><a class="btn pri" href="${esc(page)}" target="_blank" rel="noopener">Open it on AllTrails</a>`;
    fr.style.visibility = "hidden";
  }, 8000);
  fr.src = src;
  $("embed").hidden = false;
  $("embedClose").focus();
}
function closeEmbed() { $("embed").hidden = true; $("embedFrame").src = "about:blank"; clearTimeout(embedTimer); }
TM.closeEmbed = closeEmbed;
function importText(text) {
  if (!text.trim()) return;
  const at = allTrailsEmbed(text);
  if (at === "unsupported") { TM.say("That AllTrails link isn't a trail page. Open the trail itself and copy its link, or use Share → Embed.", true); return; }
  if (at) { showEmbed(at); impIn.value = ""; return; }
  try {
    const gj = parseTrack(text);
    TM.addUserLayer(gj, trackName(gj, "Pasted track"));
    impIn.value = "";
  } catch (e) { TM.say("Couldn't read that. Paste an AllTrails trail link, or GPX, KML or GeoJSON text.", true); }
}
$("imp").addEventListener("submit", e => { e.preventDefault(); importText(impIn.value); });
impIn.addEventListener("paste", e => { const t = e.clipboardData?.getData("text"); if (!t) return; e.preventDefault(); importText(t); });
$("embedClose").addEventListener("click", closeEmbed);
L.DomEvent.disableClickPropagation($("embed")); L.DomEvent.disableScrollPropagation($("embed"));

// On phones the import box lives in the sheet, under Your layers.
const mq = matchMedia("(max-width:760px)");
function placeImport() {
  const f = $("imp");
  if (mq.matches) { $("impSlot").appendChild(f); f.classList.remove("inbar"); }
  else { $("topbar").insertBefore(f, $("search")); f.classList.add("inbar"); }
}
mq.addEventListener("change", placeImport); placeImport();

// Restore saved layers: build them all first, then draw the list once.
TM.restoreUser = function () {
  for (const d of userDefs) { try { build(d); } catch (e) { console.warn("Couldn't restore", d.name, e); } }
  render();
};
})();
