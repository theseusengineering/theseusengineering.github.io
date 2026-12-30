/* Loops on project pages: play only while on screen, each with its own Pause button. */
(()=>{const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("video[data-loop]").forEach(v=>{
  const box=document.createElement("div"),b=document.createElement("button");let want=!calm;
  box.className="loopbox";v.replaceWith(box);box.append(v,b);b.type="button";b.className="pause";
  const label=()=>{b.textContent=want?"Pause":"Play";b.setAttribute("aria-label",b.textContent+" animation")};
  let seen=false;const go=()=>want&&seen?v.play().catch(()=>{}):v.pause();
  b.onclick=()=>{want=!want;label();go()};label();
  new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;go()},{threshold:.25}).observe(box);
})})();
