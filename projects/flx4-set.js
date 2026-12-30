/* My recorded 12-minute set played back on the 3D controller. Data: flx4-set-data.js (tools/build_flx4_assets.py), every
   press, knob and fader move the real controller sent, in milliseconds. The strip below the picture is the same recording. */
(()=>{
const box=document.getElementById("deck"),canvas=box.querySelector("canvas"),strip=document.getElementById("strip"),range=document.getElementById("settime"),play=document.getElementById("setplay"),fast=document.getElementById("setfast"),clock=document.getElementById("setclock"),now=document.getElementById("setnow"),line=document.createElement("i");
line.className="now";strip.append(line);
const START=105000;let told=null,END=742000,t=START,on=false,speed=1,last=0,ready=0,seen=false,D=null,draw=()=>{};
const mmss=v=>{const s=Math.floor(v/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const names={load:"loads a song",play:"play",cue:"cue",loop:"4-beat loop",sync:"sync",phones:"headphones",smart:"Smart CFX",fx:"Beat FX"};
const tell=()=>{range.value=t/1000;range.setAttribute("aria-valuetext",mmss(t));clock.textContent=mmss(t)+" of "+mmss(END);line.style.setProperty("--p",t/END);
  if(!D)return;let i=D.hit.findLastIndex(h=>h[0]<=t);const h=i>=0&&t-D.hit[i][0]<2500?D.hit[i]:null,s=h?`Deck ${h[2]+1}: `+(h[1].startsWith("pad")?(h[3]>15?"effect pad ":"hot cue ")+(h[3]>15?h[3]%8+1:"ABCDEFGH"[h[3]%8]):names[h[1].replace(/\d$/,"")]):"";const a=told&&t>=told.at-150&&t<told.at+6500?told.say:s+(h&&D.hit[i-1]?.[1]===h[1]&&h[0]-D.hit[i-1][0]<400?" ×2":"");if(now.textContent!==a)now.textContent=a};
const set=v=>{t=Math.max(0,Math.min(END,v));tell();draw()};
const tick=n=>{if(!on)return;const d=Math.min(100,n-(last||n));last=n;if(seen)set(t+d*speed);if(t>=END)return stop();requestAnimationFrame(tick)};
const stop=()=>{on=false;play.textContent="Play"},go=()=>{if(on)return;if(t>=END-600)t=0;on=true;last=0;play.textContent="Pause";requestAnimationFrame(tick)};
play.onclick=()=>on?stop():go();
fast.onclick=()=>{speed=speed===1?4:1;fast.setAttribute("aria-pressed",speed===4)};
range.oninput=()=>{told=null;set(range.value*1000)};
strip.onclick=e=>{const r=strip.querySelector("svg").getBoundingClientRect(),u=(e.clientX-r.left)/r.width;if(u>=0){told=null;set(u*END)}};
document.querySelectorAll("[data-at]").forEach(b=>b.onclick=()=>{told={at:b.dataset.at*1000,say:b.dataset.say};set(told.at-2000);if(speed===4)fast.click();go();play.focus({preventScroll:true});const r=box.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)box.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})});
tell();

const start=async()=>{
  const load=window.flx4Load,[geo]=await Promise.all([window.flx4Parts(),load("flx4-controller.js"),load("flx4-set-data.js"),document.fonts?.load("600 12px Overpass").catch(()=>0)]);
  D=window.FLX4SET;END=D.end;range.max=END/1000;const T=window.T3,R=new T.WebGLRenderer({canvas,antialias:true});
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=true;R.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene();scene.background=new T.Color("#2a2e33");scene.environment=new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(),.04).texture;scene.environmentIntensity=.6;
  const world=new T.Group();world.rotation.x=-Math.PI/2;scene.add(world);const cam=new T.PerspectiveCamera(24,1,100,5000);
  const sun=new T.DirectionalLight("#fff4e6",2.2);sun.position.set(-320,700,120);sun.target.position.set(0,0,-133);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=1;Object.assign(sun.shadow.camera,{left:-300,right:300,top:240,bottom:-240,near:200,far:1200});scene.add(sun,sun.target);
  const floor=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({opacity:.32}));floor.receiveShadow=true;world.add(floor);
  const body=new T.Mesh(geo.Deck_body.g,new T.MeshStandardMaterial({color:"#1d1e20",roughness:.5}));body.castShadow=body.receiveShadow=true;
  const deck=flx4Controller(T,body,true),{move,spot,Y,TOP}=deck.live;world.add(deck);
  /* a flash over each button: blue for deck 1, orange for deck 2, as in the strip */
  const glow={},tint=["#3d8fe8","#ff7a1a"];
  const flash=(k,d)=>glow[k+"/"+d]??=(()=>{const[x,y,w,h]=spot[k],m=new T.Mesh(h?new T.RoundedBoxGeometry(w,h,1,2,.45):new T.CylinderGeometry(w,w,1,40).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:tint[d],transparent:true,toneMapped:false,depthWrite:false}));m.position.set(x,y,TOP+3.4);deck.add(m);return m})();
  const at=(a,v)=>{let l=0,h=a.length/2;while(l<h){const m=l+h>>1;a[m*2]<=v?l=m+1:h=m}return l?a[l*2-1]:a[1]};
  const place=()=>{
    for(const[k,a]of Object.entries(D.cc)){const v=at(a,t),m=move[k];if(!m)continue;
      if(k.startsWith("vol"))m.position.y=Y(1016-174*v/127);else if(k.startsWith("tempo"))m.position.y=Y(842+265*v/127);
      else if(k.startsWith("jog"))m.rotation.z=-v*Math.PI/180*D.jog;else m.rotation.z=-(v/127-.5)*4.72}
    for(const m of Object.values(glow))m.visible=false;
    for(let i=D.hit.findLastIndex(h=>h[0]<=t);i>=0&&t-D.hit[i][0]<900;i--){const h=D.hit[i],m=flash(h[1],h[2]),u=(t-h[0])/900;if(!m.visible){m.visible=true;const next=D.hit[i+1];m.material.opacity=next&&next[1]===h[1]&&next[0]-t<60?.1:Math.max(0,1-Math.max(0,u-.25)/.75)}}};
  const look=()=>{const d=Math.max(690,1290/cam.aspect);cam.position.set(0,20+d*.88,-133+d*.475);cam.lookAt(0,20,-133)};
  let due=0;draw=()=>{if(!due&&seen)due=requestAnimationFrame(()=>{due=0;place();R.render(scene,cam)})};
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;R.setPixelRatio(Math.min(2,devicePixelRatio));R.setSize(w,h,false);cam.aspect=w/h;look();cam.updateProjectionMatrix();place();R.render(scene,cam)};
  new ResizeObserver(size).observe(box);size();tell();box.classList.add("live");box.dataset.ready=1};
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)draw()}).observe(box);
const near=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting)||ready)return;ready=1;near.disconnect();start().catch(e=>{console.error(e);box.dataset.ready="failed"})},{rootMargin:"900px"});near.observe(box);
})();
