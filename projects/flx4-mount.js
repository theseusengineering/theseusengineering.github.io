/* The FLX4 iPad mount, from its real print files: off the print bed, put together, clamped on, opened, loaded, then
   the two side mounts. Every printed part is the file I printed. Data: flx4-mount-data.js (tools/build_flx4_mount.py);
   the controller's knobs and buttons: flx4-controller.js. Everything is in millimetres; z is up until the last group turns it. */
(()=>{
const box=document.getElementById("mount"),canvas=box.querySelector("canvas"),range=document.getElementById("mountrange"),play=document.getElementById("mountplay"),note=document.getElementById("mountnote"),steps=[...document.querySelectorAll("#mountsteps button")];
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,LAST=6;
let t=LAST,go=null,wait=0,ready=0,draw=()=>{},level=()=>{},visible=false,yaw=0,tilt=0;
const say=()=>{const k=Math.min(LAST,Math.ceil(t-.02));steps.forEach((b,i)=>b.setAttribute("aria-current",i===k?"step":"false"));if(note.dataset.k!==String(k)){note.dataset.k=k;note.textContent=steps[k].dataset.note}};
const set=v=>{t=Math.max(0,Math.min(LAST,v));range.value=t;range.setAttribute("aria-valuetext",steps[Math.round(t)].textContent);say();draw()};
/* move to a step. Putting it together takes longest; going back is a quick rewind */
const secs=[5.5,2.4,2.2,2.6,2.2,2.8],clock=v=>{let s=0;for(let i=0;i<LAST;i++)s+=secs[i]*Math.max(0,Math.min(1,v-i));return s},unclock=s=>{for(let i=0;i<LAST;i++){if(s<=secs[i])return i+s/secs[i];s-=secs[i]}return LAST};
const run=(to,then)=>{stop();if(calm){set(to);return}const a=clock(t),b=clock(to),back=b<a,ms=back?Math.min(1800,600+(a-b)*120):Math.max(400,(b-a)*1000);let z=0;go={then};play.textContent="Pause";
  const f=n=>{z||=n;const u=Math.min(1,(n-z)/ms),v=back?u*u*(3-2*u):u;set(u<1?unclock(a+(b-a)*v):to);if(u<1)go.id=requestAnimationFrame(f);else{go=null;play.textContent="Play";then?.()}};go.id=requestAnimationFrame(f)};
const stop=()=>{clearTimeout(wait);wait=0;if(go)cancelAnimationFrame(go.id);go=null;play.textContent="Play"};
/* Play stops at every step long enough to read its note */
const tour=()=>{const k=Math.min(LAST,Math.floor(t+.02)+1);run(k,()=>{if(k<LAST)rest(1800)})},rest=ms=>{play.textContent="Pause";wait=setTimeout(tour,ms)};
play.onclick=()=>{if(go||wait)return stop();level();if(calm){set(t>=LAST-.01?0:Math.floor(t+.02)+1);return}if(t>=LAST-.01)run(0,()=>rest(2500));else tour()};
range.oninput=()=>{stop();set(+range.value)};
steps.forEach((b,i)=>b.onclick=()=>{level();run(i)});
set(LAST);

/* shared with the recorded-set viewer (flx4-set.js): each file loads once, and the parts are unpacked once */
const got={},script=window.flx4Load=src=>got[src]??=new Promise((y,n)=>{const s=document.createElement("script");s.src=src;s.onload=y;s.onerror=n;document.head.append(s)});
const geometry=window.flx4Parts=()=>got.parts??=(async()=>{await Promise.all([script("../bench/three-kit.js"),script("flx4-mount-data.js")]);
  const T=window.T3,D=window.FLX4,out={};
  const raw=await new Response(new Blob([Uint8Array.from(atob(D.data),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();D.data=0;let at=0;
  for(const p of D.parts){
    const q=new Uint16Array(raw.slice(at,at+p.n*6));at+=p.n*6;const nr=new Int8Array(raw.slice(at,at+p.n*3));at+=p.n*3+(p.n*3)%2;const ix=new Uint16Array(raw.slice(at,at+p.i*2));at+=p.i*2;
    const P=new Float32Array(p.n*3),N=new Float32Array(p.n*3),mid=[0,0,0];
    for(let k=0;k<3;k++){let a=1e9,b=-1e9;for(let i=0;i<p.n;i++){const v=p.low[k]+q[k*p.n+i]/65535*p.span;P[i*3+k]=v;N[i*3+k]=nr[k*p.n+i]/127;a=Math.min(a,v);b=Math.max(b,v)}mid[k]=(a+b)/2}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(ix,1));
    out[p.name]={g,mid}}
  return out})();
const start=async()=>{
  const[geo]=await Promise.all([geometry(),script("flx4-controller.js"),document.fonts?.load("600 12px Overpass").catch(()=>0)]);
  const T=window.T3,D=window.FLX4,R=new T.WebGLRenderer({canvas,antialias:true});
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;
  const scene=new T.Scene();scene.background=new T.Color("#2a2e33");
  scene.environment=new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
  const cam=new T.PerspectiveCamera(30,1,100,6000),world=new T.Group();world.rotation.x=-Math.PI/2;scene.add(world);
  const sun=new T.DirectionalLight("#fff4e6",2.1);sun.position.set(-420,760,300);sun.target.position.set(0,60,-220);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=1.2;
  Object.assign(sun.shadow.camera,{left:-520,right:520,top:520,bottom:-520,near:100,far:1800});scene.add(sun,sun.target);
  const rim=new T.DirectionalLight("#dfe8f5",.7);rim.position.set(420,520,-620);scene.add(rim);
  const mat=(c,r=.6,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const add=(p,g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
  const slab=(x,y,z,r=2)=>new T.RoundedBoxGeometry(x,y,z,3,r);
  /* a floor that only shows shadow */
  const floor=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.ShadowMaterial({opacity:.32}));floor.receiveShadow=true;floor.position.z=-5.5;world.add(floor);

  /* ---- unpack the real parts ---- */
  const PLANE=new T.Matrix4().fromArray(D.plane),part={};
  const BED=-330; /* the print bed stands to the left of where the mount goes together */
  for(const p of D.parts){
    const{g,mid}=geo[p.name];
    const m=new T.Mesh(g,mat(p.color,.62));m.name=p.name;m.castShadow=m.receiveShadow=true;
    part[p.name]={m,mid:new T.Vector3(...mid),color:new T.Color(p.color),bed:new T.Matrix4().makeTranslation(BED-128,98,0).multiply(new T.Matrix4().fromArray(p.bed))};
  }
  const order=["Clamp","Arm_L","Mini_arm_L","Arm_R","Mini_arm_R","Front_lip_plate","Hub_holder"],black=new T.Color("#1b1c1e");
  for(const n of order){const m=part[n].m;m.matrixAutoUpdate=false;world.add(m)}
  /* the hinge barrels: ordinary M5 and M3 rivet nuts, each riding in its own arm */
  const steel=mat("#d5dade",.3,.9),phi=D.phi*Math.PI/180;
  for(const[s,k]of[[-1,"L"],[1,"R"]])for(const[n,u,r]of[["Arm_",0,5],["Mini_arm_",D.joint,3.95]])add(part[n+k].m,new T.RingGeometry(r*.42,r,40),steel,s*(D.pivot[0]+u*Math.cos(phi)),D.pivot[1]+u*Math.sin(phi),-.08);

  /* ---- controller, iPad, side mounts, print bed ---- */
  part.Deck_body.m.material.roughness=.5;const deck=flx4Controller(T,part.Deck_body.m);world.add(deck);
  const pad=new T.Group();pad.matrixAutoUpdate=false;world.add(pad);
  {const[w,h,d]=D.ipad,tex=new T.TextureLoader().load(D.screen,()=>draw());tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;Object.assign(part.iPad.m.material,{metalness:.75,roughness:.38});pad.add(part.iPad.m);
   const o=new T.Shape(),r=16.6,X=w/2-.7,Y=h/2-.7;o.moveTo(-X+r,-Y);o.lineTo(X-r,-Y);o.absarc(X-r,-Y+r,r,-Math.PI/2,0);o.lineTo(X,Y-r);o.absarc(X-r,Y-r,r,0,Math.PI/2);o.lineTo(-X+r,Y);o.absarc(-X+r,Y-r,r,Math.PI/2,Math.PI);o.lineTo(-X,-Y+r);o.absarc(-X+r,-Y+r,r,Math.PI,Math.PI*1.5);
   const cy=D.foam+h/2;add(pad,new T.ShapeGeometry(o,12),mat("#060708",.18),0,cy,D.foam+d+.08);
   add(pad,new T.PlaneGeometry(227.1,157.8),new T.MeshBasicMaterial({map:tex,toneMapped:false}),0,cy,D.foam+d+.2).castShadow=false}
  const right=new T.Group(),left=new T.Group();world.add(right,left);left.add(part.Bank_mount.m,part.Bank.m);
  for(const n of["ends","pads","knobs","body","mount"])right.add(part["LPD8_"+n].m);part.LPD8_body.m.material.roughness=.45;
  { /* pad edges light up: green vocals, red instruments, purple bass, blue drums, from the back */
    const c=["#35c46a","#e0483e","#9a5be0","#3f7df0"].map(c=>new T.MeshBasicMaterial({color:c,toneMapped:false}));
    for(const[a,b,e,f,z]of D.pads){const m=c[Math.min(3,Math.max(0,Math.round((239.4-e)/34.3)))];for(const s of[-1,1]){add(right,new T.BoxGeometry(b-a,1.1,.5),m,(a+b)/2,(e+f)/2+s*((f-e)/2-.55),z);add(right,new T.BoxGeometry(1.1,f-e,.5),m,(a+b)/2+s*((b-a)/2-.55),(e+f)/2,z)}}
    for(const x of[273.4,308.7])for(const y of[115.5,86.5,57.5,28.5])add(right,new T.BoxGeometry(1.2,8,.5),mat("#d9dcdf"),x,y+3.6,49.3)}
  const bed=new T.Group();world.add(bed);add(bed,slab(256,256,5,2),mat("#454b52",.8),0,226,-2.7);
  {const l=[];for(let i=0;i<=8;i++){const a=-128+i*32;l.push(a,98,.05,a,354,.05,-128,226+a,.05,128,226+a,.05)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(l,3));bed.add(new T.LineSegments(g,new T.LineBasicMaterial({color:"#6d7680"})))}

  /* ---- where everything is at time t ---- */
  const S=(a,b,v=t)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)},far=(a,b)=>Math.pow(1-Math.max(0,Math.min(1,(t-a)/(b-a))),2.2),rad=Math.PI/180; /* far: how much of a slide is left, fast then gentle */
  const turn=(x,y,a)=>new T.Matrix4().makeTranslation(x,y,0).multiply(new T.Matrix4().makeRotationZ(a)).multiply(new T.Matrix4().makeTranslation(-x,-y,0));
  /* the right arm lifts a little while its hook folds out, or the hook would run into the clamp.
     arm angles: 0 is open. Folded, a main arm lies flat along the ledge and its mini arm is turned half a circle back onto it. */
  const pose=()=>{const L=S(2.05,2.6),Lm=S(2.4,2.95),lift=.28*S(2.2,2.4)*(1-S(2.72,2.96)),Rm=S(2.32,2.8),R=S(4,4.6);return{"-1":[1-L,1-Lm],"1":[1-R-lift,1-Rm]}};
  const joint=(s,mini,p)=>{const m=PLANE.clone().multiply(turn(s*D.pivot[0],D.pivot[1],-s*phi*p[s][0]));if(mini)m.multiply(turn(s*(D.pivot[0]+D.joint*Math.cos(phi)),D.pivot[1]+D.joint*Math.sin(phi),s*Math.PI*p[s][1]));return m};
  const side={Arm_L:[-1,0],Mini_arm_L:[-1,1],Arm_R:[1,0],Mini_arm_R:[1,1]},starts=[.02,.17,.27,.37,.47,.58,.68],SPAN=.31;
  const A=new T.Vector3,B=new T.Vector3,up=new T.Vector3().setFromMatrixColumn(PLANE,1),out=new T.Vector3().setFromMatrixColumn(PLANE,2),qa=new T.Quaternion,qb=new T.Quaternion,one=new T.Vector3(1,1,1);
  const place=()=>{const p=pose(),dark=S(5.1,5.9);
    order.forEach((n,i)=>{const o=part[n],end=side[n]?joint(...side[n],p):PLANE.clone(),v=(t-starts[i])/SPAN,m=o.m.matrix;o.m.material.color.copy(o.color).lerp(black,dark);
      if(v>=1)m.copy(end);else if(v<=0)m.copy(o.bed);else{ /* lift off the bed, cross over, then push home along the screw direction */
        const go=S(.12,.72,v),home=1-S(.66,1,v);
        qa.setFromRotationMatrix(o.bed);qb.setFromRotationMatrix(end);A.copy(o.mid).applyMatrix4(o.bed);B.copy(o.mid).applyMatrix4(end).addScaledVector(out,(i===0?0:i===6?-90:80)*home);if(i===0)B.z+=60*home;else if(i<5)B.addScaledVector(up,5*home);A.lerp(B,go);
        A.z+=(i===0?20:95)*S(0,.3,v)*(1-S(.45,.72,v));if(i===6)A.y+=70*Math.sin(Math.PI*go);qa.slerp(qb,S(.2,.66,v));
        m.compose(A,qa,one).multiply(new T.Matrix4().makeTranslation(-o.mid.x,-o.mid.y,-o.mid.z))}
      o.m.matrixWorldNeedsUpdate=true});
    bed.visible=t<1.6;bed.position.x=BED-S(1,1.6)*900;
    deck.visible=t>1;deck.position.y=-far(1,1.95)*620;
    /* the iPad goes in from the left, stops short of the middle, past the arc of the right hook, then slides across once the right arm is up */
    pad.visible=t>3;pad.matrix.copy(PLANE).multiply(new T.Matrix4().makeTranslation(-far(3,3.95)*600-50*(1-S(4.6,4.98)),0,0));pad.matrixWorldNeedsUpdate=true;
    right.visible=left.visible=t>5;right.position.x=far(5,5.85)*560;left.position.x=-far(5.1,5.97)*560};
  /* camera: a view for each step, plus whatever the visitor has turned */
  const views=[[-330,112,-226,-30,24,900],[0,58,-300,22,17,600],[0,48,-175,24,27,900],[4,84,-185,20,23,900],[-12,84,-185,12,22,920],[0,84,-180,-14,22,920],[16,58,-150,-24,29,985]];
  const look=()=>{const i=Math.min(LAST-1,Math.floor(t)),u=S(i,i+1),v=views[i].map((a,k)=>a+(views[i+1][k]-a)*u),a=v[3]*rad+yaw,e=Math.max(.04,Math.min(1.45,v[4]*rad+tilt)),d=v[5]*Math.max(1,1.787/cam.aspect);
    cam.position.set(v[0]+d*Math.sin(a)*Math.cos(e),v[1]+d*Math.sin(e),v[2]+d*Math.cos(a)*Math.cos(e));cam.lookAt(v[0],v[1],v[2])};
  let due=0;draw=()=>{if(!due&&visible)due=requestAnimationFrame(()=>{due=0;place();look();R.render(scene,cam)})};
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;R.setPixelRatio(Math.min(2,devicePixelRatio));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()};
  new ResizeObserver(size).observe(box);new IntersectionObserver(e=>{visible=e[e.length-1].isIntersecting;if(visible)draw();else if(go||wait)stop()}).observe(box);
  let hold=null;canvas.rig={T,scene,world,cam,R,part,PLANE,pad,place,set};canvas.onpointerdown=e=>{cancelAnimationFrame(turning);hold=[e.clientX,e.clientY,yaw,tilt];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!hold)return;yaw=hold[2]-(e.clientX-hold[0])*.008;if(e.pointerType!=="touch")tilt=Math.max(-.45,Math.min(.9,hold[3]+(e.clientY-hold[1])*.006));label();draw()};
  canvas.onpointerup=canvas.onpointercancel=()=>hold=null;
  canvas.onkeydown=e=>{const k={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(!k)return;e.preventDefault();yaw+=k[0];tilt=Math.max(-.45,Math.min(.9,tilt+k[1]));label();draw()};
  /* turning the whole rig: the button swaps sides, and a new step brings a dragged view back to straight */
  const side_=document.getElementById("mountback"),behind=()=>Math.abs(Math.sin(yaw/2))>.7,label=()=>{side_.textContent=behind()?"See the front":"See the other side"};let turning=0;
  const face=to=>{cancelAnimationFrame(turning);const from=yaw%(2*Math.PI),lean=tilt,way=Math.atan2(Math.sin(to-from),Math.cos(to-from));if(calm){yaw=to;tilt=0;label();return draw()}let a0=0;
    const f=a=>{a0||=a;const u=Math.min(1,(a-a0)/900),v=u*u*(3-2*u);yaw=from+way*v;tilt=lean*(1-v);label();draw();if(u<1)turning=requestAnimationFrame(f)};turning=requestAnimationFrame(f)};
  side_.onclick=()=>face(behind()?0:Math.PI);level=()=>{const to=behind()?Math.PI:0;if(Math.abs(Math.sin((yaw-to)/2))>.01||Math.abs(tilt)>.01)face(to)};
  visible=true;size();place();look();R.render(scene,cam);box.classList.add("live");box.dataset.ready=1;
};
/* load the 3D only when it is nearly on screen */
const seen=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting)||ready)return;ready=1;seen.disconnect();start().catch(e=>{console.error(e);box.dataset.ready="failed"})},{rootMargin:"600px"});seen.observe(box);
})();
