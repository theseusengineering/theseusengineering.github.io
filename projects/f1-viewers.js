/* The two real F1 pages. Each loads when it is nearly on screen and shows its picture until it is ready to play. */
(()=>{
const all=[...document.querySelectorAll(".viewer")],ok=!!document.createElement("canvas").getContext("webgl2")&&"DecompressionStream" in window;
all.forEach(v=>{
const win=v.querySelector(".viewwin"),note=v.querySelector(".viewnote"),id=v.id;let f=null,timer=0,race=v.querySelector("[aria-pressed=true]")?.dataset.race;
const fail=()=>{note.textContent="This replay needs 3D graphics, which this browser has turned off."};
const wait=()=>{win.classList.remove("on");note.textContent="Loading the replay";clearTimeout(timer);timer=setTimeout(()=>{note.textContent="Still loading. It can take a while on a slow connection."},15000)};
const start=()=>{if(f)return;if(!ok)return fail();wait();f=document.createElement("iframe");f.title=v.dataset.name;f.allow="fullscreen";f.src=v.dataset.src.replace(/race=[\w-]+/,"race="+race);win.append(f)};
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();start()}},{rootMargin:"300px 0px"}).observe(win);
addEventListener("message",e=>{if(!f||e.source!==f.contentWindow||e.data?.f1!==id)return;if(e.data.type==="ready"){clearTimeout(timer);win.classList.add("on");note.textContent="";if(e.data.race){race=e.data.race;v.querySelectorAll("[data-race]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.race===race))}}});
v.querySelectorAll("[data-race]").forEach(b=>b.onclick=()=>{v.querySelectorAll("[data-race]").forEach(x=>x.setAttribute("aria-pressed",x===b));if(b.dataset.race===race)return;race=b.dataset.race;if(!f)return;if(!win.classList.contains("on"))wait();f.contentWindow.postMessage({f1do:{race}},"*")});
const full=v.querySelector(".full-btn");if(!v.requestFullscreen)full.hidden=true;full.onclick=()=>document.fullscreenElement?document.exitFullscreen():v.requestFullscreen();
v.addEventListener("fullscreenchange",()=>{full.textContent=document.fullscreenElement===v?"Close full screen":"Full screen"});
});
})();
