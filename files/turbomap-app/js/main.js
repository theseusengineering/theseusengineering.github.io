// TurboMap boot + global keys + phone sheet.
(function () {
const { $ } = TM;

// phone bottom sheet: Layers toggle, inert while collapsed
const side = $("side"), toggle = $("toggle"), body = $("sideBody"), mq = matchMedia("(max-width:760px)");
function setSheet(open) {
  side.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  body.inert = mq.matches && !open;
}
toggle.addEventListener("click", () => setSheet(!side.classList.contains("open")));
TM.map.on("click", () => { if (mq.matches && side.classList.contains("open")) setSheet(false); });
let y0 = null;
toggle.addEventListener("touchstart", e => { y0 = e.touches[0].clientY; }, { passive: true });
toggle.addEventListener("touchend", e => { if (y0 != null && e.changedTouches[0].clientY - y0 > 40 && side.classList.contains("open")) setSheet(false); y0 = null; });
mq.addEventListener("change", () => setSheet(false));
setSheet(false);

// Escape closes the topmost thing
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || TM.isMeasuring?.()) return;
  if ($("cond").open) return;   // the dialog handles its own Escape
  const pop = [...document.querySelectorAll(".pop")].find(p => !p.hidden);
  if (pop) { pop.hidden = true; document.querySelectorAll(".chip[aria-expanded]").forEach(x => x.setAttribute("aria-expanded", "false")); return; }
  if (!$("embed").hidden) { TM.closeEmbed(); return; }
  if (!$("route").hidden) { TM.closeRoute(); return; }
  TM.map.closePopup();
  if (side.classList.contains("open")) setSheet(false);
});

TM.renderPanel();
TM.apply().then(() => {
  TM.restoreUser();
  TM.after.forEach(f => f());
  // index switched-off layers once the map has settled, so search covers everything
  setTimeout(() => TM.indexAll(), 2500);
});
})();
