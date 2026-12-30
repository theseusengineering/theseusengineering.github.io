/* The printable stage, folding. Three flat pictures are placed in 3D with the same viewpoint the sheet was drawn for. */
(()=>{
const box=document.getElementById("fold"),range=document.getElementById("foldrange"),calm=matchMedia("(prefers-reduced-motion: reduce)").matches,HOME=[.8,.5];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},mix=(a,b,t)=>a+(b-a)*t;
const [floor,left,back]=box.querySelectorAll("i");let off=[0,0],want=[0,0],auto=false,seen=false,dirty=true;
function draw(){
  const t=range.value/100,q=t*Math.PI/2,C=Math.cos(q),Z=Math.sin(q),s=t*t*(3-2*t),az=HOME[0]+off[0],el=mix(1.5,HOME[1],s)+off[1]*s,W=box.clientWidth,H=box.clientHeight;
  const e=[190+1500*Math.cos(el)*Math.cos(az),210+1500*Math.cos(el)*Math.sin(az),110+1500*Math.sin(el)],aim=[mix(70,215,s),mix(80,230,s),mix(0,170,s)];
  const f=unit(aim.map((x,i)=>x-e[i])),r=unit(cross(f,[0,0,1])),u=cross(r,f),F=Math.min(W,H)*mix(1.08,1.44,s)*(1-.2*Math.sin(Math.PI*t));
  /* a panel: where its top left corner is, and which way its picture's right and down edges run */
  const put=(p,o,a,b)=>{const v=(k,pt)=>[dot(r,k),-dot(u,k),(pt?F:0)-dot(f,k),+pt].map(x=>+x.toFixed(5));p.style.transform=`perspective(${F}px) matrix3d(${[...v(a,0),...v(b,0),0,0,1,0,...v(o.map((x,i)=>x-e[i]),1)]})`};
  put(floor,[0,557,0],[1,0,0],[0,-1,0]);put(left,[-493*C,557,493*Z],[C,0,-Z],[0,-1,0]);put(back,[0,0,0],[1,0,0],[0,-C,Z]);
  left.style.filter=`brightness(${1-.13*t})`;back.style.filter=`brightness(${1-.06*t})`;
}
box.addEventListener("pointermove",e=>{const b=box.getBoundingClientRect();want=[-((e.clientX-b.left)/b.width-.5)*1.1,-((e.clientY-b.top)/b.height-.5)*.7]});
for(const n of["pointerleave","pointerup","pointercancel"])box.addEventListener(n,()=>want=[0,0]);
range.addEventListener("input",()=>{auto=false;dirty=true});
new ResizeObserver(()=>dirty=true).observe(box);
if(calm)range.value=100;
new IntersectionObserver((e,o)=>{if(e[e.length-1].isIntersecting){o.disconnect();if(!calm)auto=performance.now()+700}},{threshold:.6}).observe(box);
new IntersectionObserver(e=>seen=e[e.length-1].isIntersecting).observe(box);
requestAnimationFrame(function step(now){if(seen){
  if(auto&&now>auto){const k=Math.min((now-auto)/2600,1);range.value=100*k*k*(3-2*k);dirty=true;if(k===1)auto=false}
  const x=want[0]-off[0],y=want[1]-off[1];if(Math.abs(x)+Math.abs(y)>.0005){const k=calm?1:.12;off=[off[0]+x*k,off[1]+y*k];dirty=true}
  if(dirty){dirty=false;draw()}}requestAnimationFrame(step)});
draw();
})();
