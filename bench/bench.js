/* Cal's Workshop: a dark 3D desk where each project is something you can click. Sizes are metres. */
(()=>{
const T=window.T3,root=document.getElementById("bench");if(!T){root.classList.remove("live","wait");return}
const canvas=root.querySelector("canvas"),calm=matchMedia("(prefers-reduced-motion: reduce)").matches,shot=new URLSearchParams(location.search).get("hover");
let R;try{R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"})}catch(e){root.classList.remove("live","wait");return}
root.classList.add("live","wait");
/* the bench stays dark until every model and picture has arrived, then the lights come up once */
const jobs=[],job=p=>(jobs.push(p),p);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const tags=Object.fromEntries([...root.querySelectorAll("[data-item]")].map(a=>[a.dataset.item,a]));
const scene=new T.Scene();scene.background=new T.Color("#050607");scene.fog=new T.Fog("#050607",2.6,5.2);
const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;scene.environmentIntensity=.018;
const cam=new T.PerspectiveCamera(40,1,.05,12);

/* ---- materials ---- */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const paint=(w,h,f,rx=1,ry=1,colour=true)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(colour)t.colorSpace=T.SRGBColorSpace;return t};
const wood=paint(1024,1024,(g,w,h)=>{const n=9,b=h/n;for(let i=0;i<n;i++){let x=-rnd()*400;while(x<w){const l=300+rnd()*380,q=rnd();g.fillStyle=`hsl(${24+q*7} ${34+q*10}% ${21+q*9}%)`;g.fillRect(x,i*b,l,b);
  g.save();g.beginPath();g.rect(x,i*b,l,b);g.clip();for(let k=0;k<46;k++){const y=i*b+rnd()*b,a=rnd()*7;g.strokeStyle=`rgba(${rnd()<.6?"12,6,2":"190,130,80"},${.05+rnd()*.12})`;g.lineWidth=.6+rnd()*1.8;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.3,y+a,x+l*.6,y-a,x+l,y+a*.4);g.stroke()}g.restore();
  g.fillStyle="rgba(0,0,0,.55)";g.fillRect(x+l-1,i*b,1.6,b);x+=l}g.fillStyle="rgba(0,0,0,.6)";g.fillRect(0,i*b,w,1.6)}},2.2,1);
const peg=k=>paint(256,256,(g,w)=>{g.fillStyle=k?"#fff":"#31363b";g.fillRect(0,0,w,w);g.fillStyle=k?"#000":"#07080a";for(const[x,y]of[[64,64],[192,192],[64,320],[192,-64]]){g.beginPath();g.roundRect(x-16,y-48,32,96,16);g.fill()}},1,1,!k);
const M=(c,rough=.6,metal=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,...o});
const black=M("#121416",.5),grey=M("#2b2f33",.55),rubber=M("#0b0c0d",.85),steel=M("#8d949b",.32,.9),dim=M("#1b1e21",.7),white=M("#d9dcdf",.75),alu=M("#aab0b6",.38,.85);
const box=(w,h,d,m,r=.004)=>{const q=new T.Mesh(r?new T.RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d),m);q.castShadow=q.receiveShadow=true;return q};
const cyl=(a,b,h,m,s=48)=>{const q=new T.Mesh(new T.CylinderGeometry(a,b,h,s),m);q.castShadow=q.receiveShadow=true;return q};
const put=(p,o,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o};
const pic=(u,then)=>{let ok;job(new Promise(y=>ok=y));const t=new T.TextureLoader().load(u,()=>{then?.();dirty();ok()},undefined,ok);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const LED=100;T.RectAreaLightUniformsLib.init();
let need=3;const dirty=()=>need=Math.max(need,3);
/* soft light baked in Blender: bounced light, the glow of the screens and LED strip, and contact shadows */
const lit=(m,k,ch=1)=>{const l=window.LIGHT?.[k];if(!l)return m;m.lightMap=pic(l.light,()=>m.needsUpdate=true);m.aoMap=pic(l.ao,()=>m.needsUpdate=true);m.aoMap.colorSpace=T.NoColorSpace;m.lightMap.channel=m.aoMap.channel=ch;m.lightMapIntensity=m.userData.glow=Math.PI*l.top;m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace("#include <lights_fragment_begin>",T.ShaderChunk.lights_fragment_begin.replace(/RE_Direct_RectArea\( rectAreaLight[^;]*;/,k=>`vec3 was=reflectedLight.directDiffuse,shine=reflectedLight.directSpecular;${k}reflectedLight.directDiffuse=was;vec3 led=texture2D(lightMap,vLightMapUv).rgb;reflectedLight.directSpecular=mix(shine,reflectedLight.directSpecular,smoothstep(-1.6,.75,(led.b-led.r)/max(led.b,.001)));`))};return m};
const uv1=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*2);for(let i=0;i<p.count;i++)a.set(f(p.getX(i),p.getY(i),p.getZ(i)),i*2);g.setAttribute("uv1",new T.BufferAttribute(a,2))};

/* ---- room and L-shaped desk (sizes from the Fusion room model, opened out so everything is in view) ---- */
const room=new T.Group();scene.add(room);
const wall=M("#15181b",.95);put(room,new T.Mesh(new T.PlaneGeometry(8,4),wall),0,1,-.86).receiveShadow=true;
const drape=new T.PlaneGeometry(3.6,3,260,1);{const p=drape.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,.028*Math.sin(x*46)+.014*Math.sin(x*23+1))}drape.computeVertexNormals()}
put(room,new T.Mesh(drape,M("#24282c",.95)),-1.32,.7,.6,0,Math.PI/2).receiveShadow=true;
put(room,new T.Mesh(new T.PlaneGeometry(8,6),new T.MeshBasicMaterial({color:"#020203"})),0,-.775,1,-Math.PI/2);
const top=M("#ffffff",.42,0,{map:wood});top.color.set("#8a7a70");
const L=new T.Shape();L.moveTo(-1.24,-.8);L.lineTo(1.72,-.8);L.lineTo(1.72,.26);L.lineTo(-.26,.26);L.lineTo(-.26,.95);L.lineTo(-1.24,.95);L.closePath();
{const g=new T.ExtrudeGeometry(L,{depth:.024,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:3});const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.5,p.getY(i)*1.1);uv1(g,(x,y)=>[(x+1.243)/2.966,(.953-y)/1.756]);lit(top,"desk");const q=new T.Mesh(g,top);q.castShadow=q.receiveShadow=true;put(room,q,0,-.003,0,Math.PI/2)}
for(const[x,z]of[[1.66,.2],[1.66,-.74],[-1.18,.89],[-.32,.89],[-1.18,-.74]])put(room,box(.05,.74,.05,dim),x,-.4,z);
{const t=peg(0),b=peg(1);t.repeat.set(24,8);b.repeat.set(24,8);const m=M("#ffffff",.62,0,{map:t,bumpMap:b,bumpScale:1.2});lit(m,"peg",0);put(room,new T.Mesh(new T.PlaneGeometry(2.7,.9),m),.3,.58,-.838).receiveShadow=true;
 for(const[w,h,x,y]of[[2.74,.02,.3,1.035],[2.74,.02,.3,.125],[.02,.93,-1.06,.58],[.02,.93,1.66,.58]])put(room,box(w,h,.022,dim),x,y,-.835)}
/* tools on the pegboard, kept dark */
const tool=(x,y,f)=>{const g=new T.Group();f(g);put(room,g,x,y,-.8);return g};
for(const[x,c]of[[1.12,"#7a2f12"],[1.3,"#1c4b6e"],[1.48,"#454a4f"]])tool(x,.72,g=>{const q=put(g,new T.Mesh(new T.TorusGeometry(.055,.026,18,48),M(c,.45)),0,0,.03);q.castShadow=true;for(const z of[0,.062])put(g,new T.Mesh(new T.RingGeometry(.026,.085,48),M("#17191b",.6,0,{side:2})),0,0,z)});
for(const x of[1.13,1.29,1.45])tool(x,.36,g=>{put(g,box(.13,.07,.09,M("#202428",.5),.008),0,0,.05);put(g,box(.05,.018,.002,M("#8b9095",.8),0),0,0,.096)});
/* real tools (contact.html lists who made each): name, across, height of its middle, tilt */
job((async()=>{try{const b=await new Response(new Blob([Uint8Array.from(atob(window.TOOLS),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();window.TOOLS=0;const g=await new T.GLTFLoader().parseAsync(b,""),hook=M("#50575e",.4,.8);
 for(const[n,x,y,a=0,hooks=[[0,.42]]]of[["headphones",-.75,.6],["driver_a",-.585,.69],["driver_red",-.515,.703],["driver_b",-.445,.708],["pliers",-.355,.7],["longnose",-.265,.708],["stripper",-.17,.69],["scissors",-.065,.685],["cutter",.03,.71],["caliper",.27,.86,0,[[-.3,.1],[.25,.1]]],["spanner",.63,.86,0,[[-.38,.1],[.38,.1]]],["rotary",.945,.74]]){
  const q=g.scene.getObjectByName(n);if(!q)continue;q.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
  put(room,q,x,y,-.822,0,0,a);const e=new T.Box3().setFromObject(q),w=e.max.x-e.min.x,h=e.max.y-e.min.y;for(const[u,v]of hooks)put(room,cyl(.0028,.0028,.034,hook,12),x+u*w,y+v*h*(hooks.length>1?-1:1),-.82,Math.PI/2)}
 root.dataset.tools=1;dirty()}catch(e){console.error(e);root.dataset.tools="failed"}})());

/* ---- projects ---- */
const items=[],add=(id,x,y,z,ry,o)=>{const g=new T.Group(),body=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;g.add(body);scene.add(g);const it={id,g,body,on:0,want:0,spin:0,...o};items.push(it);
  const s=new T.SpotLight(o.light||"#fff1df",0,3.2,o.cone||.36,.75,1.4);s.position.set(x+(o.from?.[0]??.1),1.5,z+(o.from?.[1]??.35));s.target.position.set(x,.05,z);s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.bias=-.0004;s.shadow.normalBias=.012;s.shadow.radius=5;s.shadow.camera.near=.4;s.shadow.camera.far=3;scene.add(s,s.target);it.spot=s;return it};
/* what's next, at the near left corner: kept just above the bottom of the window, whatever its shape */
const next={place(){const f=T.MathUtils.degToRad(cam.fov/2),d=Math.atan2(home.pos.y-home.aim.y,home.pos.z-home.aim.z),z=narrow?.62:Math.min(.88,home.pos.z-home.pos.y/Math.tan(d+Math.atan(.9*Math.tan(f)))),by=z-.585,far=home.pos.y*Math.sin(d)+(home.pos.z-z)*Math.cos(d),x=narrow?-.58:Math.max(-.58,home.pos.x-.94*Math.tan(f)*cam.aspect*far+.2),ax=narrow?-.43:-.34,az=by+(narrow?.38:x>-.575?.46:.54);if(this.ink)this.ink.q.position.set(x,.0042,z);if(this.arm){this.arm.position.set(ax,.0035,az);this.lamp.position.set(ax+.13,.78,az-.36);this.lamp.target.position.set(ax-.07,.04,az+.04)}dirty()}};
/* names lettered onto the bench */
const print=(lines,size,color)=>{const u=2000,f=`600 ${size*u}px Archivo,"Helvetica Neue",Arial,sans-serif`,c=document.createElement("canvas"),g=c.getContext("2d");g.font=f;const lh=size*u*1.3,w=Math.ceil(Math.max(...lines.map(t=>g.measureText(t).width)))+20,h=Math.ceil(lh*lines.length+size*u*.1);c.width=w;c.height=h;g.font=f;g.fillStyle="#fff";g.textBaseline="middle";g.textAlign="center";lines.forEach((t,n)=>g.fillText(t,w/2,lh*(n+.54)));
  const m=new T.CanvasTexture(c);m.anisotropy=16;m.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w/u,h/u),new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false,color}))};
/* each name has its description on the back: pointing at the project turns it over, about its long middle line */
const wrap=(t,per)=>{const w=t.split(" "),fit=n=>{const out=[""];for(const x of w){if((out.at(-1)+" "+x).trim().length>n&&out.at(-1))out.push("");out[out.length-1]=(out.at(-1)+" "+x).trim()}return out};const lines=Math.ceil(t.length/per);let n=8;while(fit(n).length>lines)n++;return fit(n)};
const letter=(it,[t,x,z,ry=0,size=.062],back,up)=>{const q=new T.Group(),turn=new T.Group(),a=print([t],size,"#aeb6be");q.position.set(x,up?up:.0042,z);q.rotation.y=ry;turn.rotation.x=up?0:-Math.PI/2;turn.add(a);q.add(turn);it.ink={turn,flat:turn.rotation.x,y:q.position.y,q,mats:[a.material],w:a.geometry.parameters.width,h:.09};
  if(back){const b=print(wrap(back,up?26:22),.036,"#aeb6be");b.rotation.x=Math.PI;b.scale.y=up?1:1.25;/* stretched along the desk, like road lettering, so it reads from the chair */turn.add(b);it.ink.mats.push(b.material);it.ink.bw=b.geometry.parameters.width;it.ink.bh=b.geometry.parameters.height*b.scale.y}(up?it.g:scene).add(q);return it.ink};
const ex=p=>p.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});

/* L.A.R.P: three foam boards, 499 x 557 x 493 mm, scaled down to fit, with the projector above */
const larp=add("larp",-.72,.003,-.14,-.2,{text:["L.A.R.P",-.77,.285],power:1.75,cone:.43,light:"#dcebff",tag:[0,.56,0],near:[.05,.5,.95],reach:.55});
{const k=.88,w=.5*k,b=larp.body,foam=M("#cfd4d9",.95);const board=(k,sx,sy,sz,x,y,z,side,f)=>{const q=box(sx,sy,sz,foam,.001);uv1(q.geometry,f);const m=lit(foam.clone(),k);(larp.boards??=[]).push(m);q.material=[0,1,2,3,4,5].map(i=>i===side?m:foam);put(b,q,x,y,z)};
 board("floor",w,.006,w,0,.003,0,2,(x,y,z)=>[x/w+.5,.5-z/w]);board("left",.006,w,w,-w/2,w/2,0,0,(x,y,z)=>[.5-z/w,y/w+.5]);board("back",w,w,.006,0,w/2,-w/2,4,(x,y)=>[x/w+.5,y/w+.5]);larp.w=w;
 put(b,box(.03,.05,.02,M("#b3262e",.4)),-w/2,.03,w/2+.012);put(b,box(.03,.05,.02,M("#1d64b8",.4)),w/2+.012,.03,-w/2);
 /* the projector on its boom, and the light coming out of it */
 const lens=new T.Vector3(-.45,.8,.3),hit=new T.Vector3(-.75,.15,-.17),dir=hit.clone().sub(lens),far=dir.length();dir.normalize();const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),dir),pr=new T.Group();
 put(pr,cyl(.04,.04,.15,M("#1d2023",.4,.2)),0,.085,0);put(pr,cyl(.0405,.0405,.006,M("#3a4046",.3,.6)),0,.03,0);const glass=put(pr,cyl(.022,.022,.008,new T.MeshBasicMaterial({color:new T.Color(6,7.5,9)})),0,.006,0);glass.castShadow=false;pr.position.copy(lens);pr.quaternion.copy(q);scene.add(pr);
 const mount=lens.clone().addScaledVector(dir,-.165);put(scene,new T.Mesh(new T.SphereGeometry(.02,20,14),black),mount.x,mount.y+.01,mount.z);put(scene,box(.024,.024,1.12,alu,.003),mount.x,mount.y+.035,mount.z-.52);
 /* values are clamped because edge-on triangles can hand the shader wild ones, which the glow turns into a white flash */
 const beamM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending,uniforms:{k:{value:1},time:{value:0},len:{value:far*1.12}},
  vertexShader:"uniform float len;varying float d,up;varying vec3 N,V,P;void main(){d=-position.y/len;P=position;up=(modelMatrix*vec4(position,1.)).y;vec4 m=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=normalize(-m.xyz);gl_Position=projectionMatrix*m;}",
  fragmentShader:"uniform float k,time;varying float d,up;varying vec3 N,V,P;void main(){float t=clamp(d,0.,1.),e=pow(clamp(abs(dot(N,V))/max(length(N)*length(V),1e-4),0.,1.),1.6),a=atan(P.x,P.z+1e-6);float streak=.86+.14*sin(a*9.+time*.5)*sin(a*23.-time*.8);float f=(.75*exp(-t*3.2)+.1)*(1.-smoothstep(.82,1.,t))*smoothstep(.27,.6,up);gl_FragColor=vec4(vec3(.62,.8,1.)*e*f*streak*k*.62,1.);}"});
 larp.beams=beamM;for(const s of[1,.62]){const L=far*1.12,g=new T.CylinderGeometry(.016,.33*s,L,72,1,true);g.translate(0,-L/2,0);const m=new T.Mesh(g,beamM);m.position.copy(lens);m.quaternion.copy(q);m.renderOrder=5;scene.add(m)}
 larp.spot.position.copy(lens).addScaledVector(dir,.02);larp.spot.target.position.copy(hit);larp.spot.shadow.camera.near=.08;larp.spot.penumbra=.35}

/* M.A.N.T.A.: the real model */
const manta=add("manta",-.06,.003,-.24,0,{text:["M.A.N.T.A.",-.02,.09],power:6.5,cone:.32,tag:[0,.32,0],near:[.1,.35,.75],turn:1});
/* TurboMap on the main monitor */
const turbo=add("turbomap",.42,.045,-.6,0,{power:1.6,light:"#cfe3ff",cone:.4,tag:[0,.56,0],near:[0,.36,.95],flatHover:1});
{const b=turbo.body,r=1.5,w=.8,h=.45,a=w/r;const face=(rad,m,ww=w,hh=h)=>{const aa=ww/rad,q=new T.Mesh(new T.CylinderGeometry(rad,rad,hh,48,1,true,Math.PI-aa/2,aa),m);q.scale.z=-1;return q};
 const scr=new T.MeshBasicMaterial({side:2,color:"#c9d2da"});scr.map=pic(SCREENS.turbomap,()=>scr.needsUpdate=true);turbo.scr=scr;
 const c=new T.CylinderGeometry(r,r,h,64,1,true,-a/2+Math.PI,a);{const u=c.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i))}
 put(b,new T.Mesh(c,scr),0,.33,r-.02);const back=new T.CylinderGeometry(r+.016,r+.016,h+.02,64,1,true,-a/2-.006+Math.PI,a+.012);put(b,new T.Mesh(back,M("#0d0f10",.5,0,{side:2})),0,.33,r-.022).castShadow=true;
 put(b,box(.05,.2,.03,black),0,.12,-.07);put(b,box(.26,.012,.18,black),0,.006,-.04)}
/* F1: the steering wheel sample that comes with Fusion, on a plain wheel base */
const f1=add("f1",.67,.25,-.1,0,{power:8.5,cone:.3,from:[.12,.75],tag:[0,.2,0],near:[0,.3,.6],steer:1,text:["F1 Telemetry",.66,.155,0]});
{const b=f1.body;b.rotation.order="XZY";b.rotation.x=-.42;b.scale.setScalar(1.5);put(f1.g,cyl(.03,.036,.16,black),0,-.03,-.12,1.15);put(f1.g,box(.19,.2,.2,black,.016),0,-.132,-.24);
 const sc=new T.MeshBasicMaterial({color:"#fff"});sc.map=pic(SCREENS.f1,()=>sc.needsUpdate=true);f1.screen=put(b,new T.Mesh(new T.PlaneGeometry(.108,.0635),sc),0,.0105,.0068);
 for(let i=0;i<15;i++)put(b,new T.Mesh(new T.SphereGeometry(.0021,10,8),new T.MeshBasicMaterial({color:i<5?"#2bff66":i<10?"#ff2d2d":"#5a7bff"})),-.043+i*.00614,.051,.0098)}

/* Standalone FLX4 with the iPad on its mount */
const flx=add("flx4",1.27,.003,-.26,-.3,{text:["Standalone FLX4",1.24,.08,-.12],power:15,cone:.36,tag:[0,.36,-.05],near:[-.12,.42,.8],sway:.4});
{const b=new T.Group();put(flx.body,b,0,-.0127,0);put(b,box(.482,.0385,.267,M("#16181b",.42),.006),0,.0338,0);const jogs=flx.jogs=[];
 for(const s of[-1,1]){const j=new T.Group();put(j,cyl(.064,.068,.014,M("#0f1113",.35),64),0,.007,0);put(j,cyl(.052,.052,.004,M("#565d64",.3,.8),64),0,.016,0);put(j,cyl(.024,.024,.002,black),0,.019,0);put(j,new T.Mesh(new T.RingGeometry(.0195,.0215,48),white),0,.0202,0,-Math.PI/2);put(j,box(.003,.001,.018,white,0),0,.0185,.037);put(b,j,s*.148,.053,-.03);jogs.push(j);
  for(let i=0;i<8;i++)put(b,box(.02,.005,.02,M("#222",.5,0,{emissive:"#ff7a1f",emissiveIntensity:i%3?.35:1.7}),.003),s*.148-.039+(i%4)*.026,.055,.066+(i>3)*.027);
  put(b,box(.01,.003,.085,rubber),s*.222,.054,.0);put(b,box(.016,.012,.01,white,.002),s*.222,.059,.012);
  [["#1ed760",.112],["#ff9d2e",.088]].forEach(([c,z])=>put(b,cyl(.0095,.0095,.005,M("#111",.4,0,{emissive:c,emissiveIntensity:1.1})),s*.225,.055,z));
  for(let i=0;i<4;i++)put(b,cyl(.007,.0085,.014,black,20),s*.024,.06,-.105+i*.032);put(b,box(.006,.003,.058,rubber),s*.024,.054,.05);put(b,box(.014,.012,.009,white,.002),s*.024,.059,.05+s*.01)}
 put(b,box(.05,.003,.006,rubber),0,.054,.105);put(b,box(.009,.012,.014,white,.002),.006,.059,.105);}
/* his printed mount, from the same print files as the FLX4 page, holding a picture of his iPad running the app (millimetres, z up) */
const script=src=>new Promise((y,n)=>{const s=document.createElement("script");s.src=src;s.onload=y;s.onerror=n;document.head.append(s)});
const unpack=async d=>(await new Response(new Blob([Uint8Array.from(atob(d),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
job((async()=>{try{await script("bench/rig-model.js");const D=window.RIG,raw=await unpack(D.data),w=new T.Group(),plane=new T.Group();D.data=0;let at=0;
 put(flx.body,w,0,0,.1335,-Math.PI/2);w.scale.setScalar(.001);plane.matrixAutoUpdate=false;plane.matrix.fromArray(D.plane);w.add(plane);const print=M("#191b1e",.6);
 for(const p of D.parts){const q=new Uint16Array(raw.slice(at,at+p.n*6));at+=p.n*6;const nr=new Int8Array(raw.slice(at,at+p.n*3));at+=p.n*3+(p.n*3)%2;const ix=new Uint16Array(raw.slice(at,at+p.i*2));at+=p.i*2;
  const P=new Float32Array(p.n*3),N=new Float32Array(p.n*3);for(let k=0;k<3;k++)for(let i=0;i<p.n;i++){P[i*3+k]=p.low[k]+q[k*p.n+i]/65535*p.span;N[i*3+k]=nr[k*p.n+i]/127}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(ix,1));const m=new T.Mesh(g,print);m.castShadow=m.receiveShadow=true;plane.add(m)}
 const[W,H,d]=D.ipad,y=D.foam+H/2,z=D.foam,glass=M("#040506",.2),scr=new T.MeshBasicMaterial({color:"#dfe4e8"});put(plane,box(W,H,d,M("#7d848b",.35,.7),2.9),0,y,z+d/2);put(plane,box(W-4,H-4,.4,glass,.19),0,y,z+d);
 scr.map=pic(D.screen,()=>scr.needsUpdate=true);put(plane,new T.Mesh(new T.PlaneGeometry(227.1,157.8),scr),0,y,z+d+.6);dirty()}catch(e){console.error(e)}})());

/* models are packed as deltas; this gives back something that makes geometry from any run of the triangles */
const model=async(m,lift=0)=>{const b=new Uint8Array(await unpack(m.data)),n=m.verts;m.data=0;let at=0;const take=(c,k)=>{const o=new Uint8Array(c*k);for(let j=0;j<k;j++)for(let i=0;i<c;i++)o[i*k+j]=b[at+j*c+i];at+=c*k;return o};
  const q=new Uint16Array(take(n,6).buffer);for(let i=3;i<q.length;i++)q[i]+=q[i-3];const P=new Float32Array(n*3);for(let i=0;i<P.length;i++)P[i]=m.low[i%3]+q[i]/65535*m.span;
  const A={position:new T.BufferAttribute(P,3),normal:new T.BufferAttribute(new Int8Array(take(n,3).buffer),3,true),color:new T.BufferAttribute(Float32Array.from(take(n,3),v=>(v/255*(1-lift)+lift)**2.2),3)},ix=new Uint32Array(take(m.indices,4).buffer);for(let i=0,l=0;i<ix.length;i++){l+=(ix[i]>>>1)^-(ix[i]&1);ix[i]=l}
  const I=new T.BufferAttribute(ix,1);return(from,count)=>{const g=new T.BufferGeometry();for(const k in A)g.setAttribute(k,A[k]);g.setIndex(I);g.setDrawRange(from,count);return g}};
/* M.A.N.T.A.: the same model and colours as its own page */
job((async()=>{try{await script("bench/boat-model.js");
  const m=window.BOAT,geo=await model(m),solid=geo(0,m.solid),glass=geo(m.solid,m.indices-m.solid);
  const make=(paint,shell)=>{const g=new T.Group(),a=new T.Mesh(solid,paint),h=new T.Mesh(glass,shell),o=new T.Group();g.rotation.x=-Math.PI/2;a.castShadow=a.receiveShadow=h.castShadow=true;g.add(a,h);o.add(g);return o};
  const boat=make(new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.1}),new T.MeshPhysicalMaterial({color:"#a9c9e6",roughness:.12,transparent:true,opacity:.3,side:2,depthWrite:false,envMapIntensity:6}));
  boat.scale.setScalar(.00047);boat.position.y=.0188;boat.rotation.y=.5;manta.body.add(boat);
  root.dataset.ready=1;dirty();
}catch(e){console.error(e);root.dataset.ready="failed"}})());

/* L.A.R.P: the Manta-Loc, the drive that lowers the camera, shown the way the real stage shows it. The model isn't in the room.
   It's drawn from where the projector thinks your eye is, and that picture is thrown onto the foam, so it only lines up if the guess is right.
   The guess wanders WRONG degrees either side of you every DRIFT seconds, enough to see lines break at the folds if you look closely. */
const WRONG=2.4,DRIFT=10,pic3d={scene:new T.Scene(),cam:new T.PerspectiveCamera(30,1,.2,6),map:new T.WebGLRenderTarget(1024,1024,{type:T.HalfFloatType,samples:4}),vp:{value:new T.Matrix4()},tex:{value:null}};
pic3d.tex.value=pic3d.map.texture;
for(const m of larp.boards){const before=m.onBeforeCompile;m.onBeforeCompile=q=>{before(q);q.uniforms.picVP=pic3d.vp;q.uniforms.pic=pic3d.tex;
  q.vertexShader=q.vertexShader.replace("void main() {","uniform mat4 picVP;varying vec4 vPic;void main() {").replace("#include <project_vertex>","#include <project_vertex>\nvPic=picVP*modelMatrix*vec4(transformed,1.);");
  /* a projector can only add light: where the picture is dark the foam is simply unlit. Most of the baked glow is the projector's own light, so it follows the picture too */
  const f=q.fragmentShader,i=f.indexOf("#include <lights_fragment_maps>");q.fragmentShader=(f.slice(0,i)+"reflectedLight.directDiffuse*=clamp(texture2D(pic,vPic.xy/max(vPic.w,.001)*.5+.5).rgb,0.,2.5);\n"+f.slice(i)).replace("#include <lights_fragment_end>","#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=mix(vec3(1.),clamp(texture2D(pic,vPic.xy/max(vPic.w,.001)*.5+.5).rgb/.16,.1,2.2),.65);").replace("void main() {","uniform sampler2D pic;varying vec4 vPic;void main() {")}}
job((async()=>{try{await script("bench/drive-model.js");const D=window.DRIVE,geo=await model(D,.17),S=pic3d.scene,stage=new T.Group(),g=new T.Group(),w=larp.w;S.background=new T.Color(.15,.16,.17);S.add(stage);larp.stage=stage;stage.add(g);
  const shade=new T.ShadowMaterial({opacity:.5});for(const[x,y,z,rx,ry]of[[0,.006,0,-Math.PI/2,0],[-w/2+.003,w/2,0,0,Math.PI/2],[0,w/2,-w/2+.003,0,0]])put(stage,new T.Mesh(new T.PlaneGeometry(w,w),shade),x,y,z,rx,ry).receiveShadow=true;
  S.add(new T.HemisphereLight("#ffffff","#6f7780",1.9));const lamp=new T.DirectionalLight("#ffffff",4.2);lamp.position.set(.5,1.1,.7);stage.add(lamp,lamp.target);lamp.target.position.set(0,.1,0);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.radius=4;lamp.shadow.normalBias=.003;Object.assign(lamp.shadow.camera,{left:-.45,right:.45,top:.45,bottom:-.45,near:.2,far:2.6});lamp.shadow.autoUpdate=false;
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:2}),clear=new T.MeshStandardMaterial({color:"#c4ccd2",roughness:.6,transparent:true,opacity:.3,depthWrite:false}),parts=[],links=[];
  g.rotation.set(-Math.PI/2,0,.62);
  for(const[from,count,glass,move,fly]of D.pieces){const q=geo(from,count);if(move.startsWith("link")){const m=new T.InstancedMesh(q,paint,210);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;links[+move[4]]=m;g.add(m)}else{const m=new T.Mesh(q,glass?clear:paint);m.castShadow=!glass;m.receiveShadow=true;g.add(m);parts.push([m,fly])}}
  /* the chain, along the path used on the M.A.N.T.A. page, with a short length of pole let down to the stage floor */
  const PITCH=12.7,R8=16.59,RD=254/Math.PI,DOWN=9.5,pin=(u,B)=>{let x,y=0,z;if(u>=0){x=R8;z=-u*PITCH}else if(u>=-2){const a=Math.PI/2-u*Math.PI/4;x=R8*Math.sin(a);z=-R8*Math.cos(a)}else if(u>=-12){x=(u+2)*PITCH;z=R8}else{const p=(-u-12)*Math.PI/20;x=-127-RD*Math.sin(p);z=R8-RD+RD*Math.cos(p);y=-6*p/Math.PI}return[B?-12-x:-68+x,y,361.7+z]},X=new T.Matrix4();
  larp.pose=e=>{for(const[m,f]of parts)m.position.set(f[0]*e,f[1]*e,f[2]*e*.4);for(const B of[0,1])for(let k=0;k<419;k++){const u=15+DOWN+B*.5-k,f=pin(u,B),r=pin(u-1,B),dx=f[0]-r[0],dz=f[2]-r[2],l=Math.hypot(dx,dz),c=-dz/l,s=-dx/l,on=u<-11.5;X.set(c,0,s,r[0]+(on?(B?190:-190)*e:0),0,1,0,r[1],-s,0,c,r[2]+80*e,0,0,0,1);links[B*2+k%2].setMatrixAt(k>>1,X)}
    links.forEach((m,i)=>{m.count=i%2?209:210;m.instanceMatrix.needsUpdate=true});g.scale.setScalar(.00072);g.position.set(.03,.006-.0365,.03);lamp.shadow.needsUpdate=true};
  larp.pose(0);dirty()}catch(e){console.error(e)}})());
const project=()=>{if(!larp.pose)return;const c=pic3d.cam,mid=new T.Vector3(0,larp.w/2,0);larp.body.updateWorldMatrix(true,false);larp.stage.matrixAutoUpdate=false;larp.stage.matrix.copy(larp.body.matrixWorld);mid.applyMatrix4(larp.body.matrixWorld);
  const a=T.MathUtils.degToRad(WRONG)*(calm?.7:Math.sin(larp.drift*2*Math.PI/DRIFT));c.position.copy(cam.position).sub(mid);const d=c.position.length();c.position.applyAxisAngle(new T.Vector3(0,1,0),a).add(mid);c.fov=2*T.MathUtils.radToDeg(Math.asin(Math.min(.95,larp.w*.88/d)));c.near=Math.max(.05,d-.6);c.lookAt(mid);c.updateProjectionMatrix();c.updateMatrixWorld();
  pic3d.vp.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);R.setRenderTarget(pic3d.map);R.render(pic3d.scene,c);R.setRenderTarget(null)};

/* ---- light for the room itself ---- */
/* LED strip on a rail above the pegboard, shining down. The desk, board and stage get it from the Blender bake (with shadows); everything else gets this same strip live. */
{const w=2.66,d=.03,x=.3,y=1.05,z=-.76,power=LED,colour="#4a8fe6";put(room,box(w+.02,.016,d+.014,dim,.003),x,y+.0095,z);const e=put(room,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:new T.Color(colour).multiplyScalar(4)})),x,y,z,Math.PI/2);e.material.userData.led={colour,power};
 const l=new T.RectAreaLight(colour,power,w,d);l.position.set(x,y-.001,z);l.rotation.x=-Math.PI/2;scene.add(l)}

/* the wheel itself */
job((async()=>{try{const w=window.WHEEL,b=new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(w.data),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()),n=w.verts;w.data=0;
  const P=new Float32Array(n*3),N=new Int8Array(n*3),I=new Uint32Array(w.indices);for(let k=0;k<3;k++)for(let i=0;i<n;i++)P[i*3+k]=(w.low[k]+(b[k*2*n+i]|b[(k*2+1)*n+i]<<8)/65535*w.span)/100;
  let a=6*n;for(let k=0;k<3;k++,a+=n)for(let i=0;i<n;i++)N[i*3+k]=b[a+i]<<24>>24;const m=w.indices;for(let i=0,l=0;i<m;i++){const z=b[a+i]|b[a+m+i]<<8|b[a+2*m+i]<<16|b[a+3*m+i]<<24;l+=(z>>>1)^-(z&1);I[i]=l}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3,true));g.setIndex(new T.BufferAttribute(I,1));
  const q=new T.Mesh(g,w.ranges.map(([,c,r,k,from,count],i)=>{g.addGroup(from,count,i);return M(c,r,k)}));q.castShadow=q.receiveShadow=true;f1.body.add(q);dirty()}catch(e){console.error(e)}})());
job(document.fonts.load('600 100px Archivo').catch(()=>{}).then(()=>{for(const i of items){const a=tags[i.id],up=i===turbo;letter(i,up?[a.textContent,0,.02,0,.058]:i.text,a.dataset.say,up?.635:0);a.classList.add("onbench");a.setAttribute("aria-description",a.dataset.say);
  const h=i.ink.hit=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({visible:false}));h.scale.set(i.ink.w+.03,.12,1);h.rotation.x=i.ink.flat;h.userData.it=i;i.ink.q.add(h);hits.push(h)}
 next.ink=letter({},["More to come...",-.58,.585,0,.046]);next.ink.mats[0].color.setScalar(.3);next.place();dirty()}));

/* the 5-axis arm, blacked out: what's next */
job((async()=>{try{const w=window.ARM,b=await new Response(new Blob([Uint8Array.from(atob(w.data),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();w.data=0;const q=new Uint16Array(b,0,w.verts*3),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=w.low[i%3]+q[i]/65535*w.span;
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b,w.verts*6,w.tris*3),1));g.computeVertexNormals();const a=new T.Mesh(g,M("#060708",.42,.1,{flatShading:true}));a.castShadow=a.receiveShadow=true;a.scale.setScalar(.6);put(scene,a,-.43,.0035,.38,0,3.45);next.arm=a;
 const l=new T.SpotLight("#dfe9ff",1.1,2,.46,.9,1.4);l.position.set(-.3,.78,.02);l.target.position.set(-.5,.04,.42);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0004;l.shadow.normalBias=.012;l.shadow.radius=5;l.shadow.camera.near=.15;l.shadow.camera.far=2;scene.add(l,l.target);next.lamp=l;next.place();
 l.shadow.autoUpdate=false;shadows.push(l);root.dataset.arm=1;dirty()}catch(e){console.error(e);root.dataset.arm="failed"}})());

/* ---- picture ---- */
const comp=new T.EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));comp.addPass(new T.RenderPass(scene,cam));const bloom=new T.UnrealBloomPass(new T.Vector2(4,4),.22,.6,.9);comp.addPass(bloom);comp.addPass(new T.OutputPass());
const home={pos:new T.Vector3(.24,1.17,1.5),aim:new T.Vector3(.24,.17,-.22)};let narrow=false;
/* upright screens: the camera stands back far enough to show the whole bench, and zooming magnifies part of that picture. x and y are the middle of what's shown, 0 to 1 across the whole picture */
const zoom={z:1,x:.5,y:.5,max:5},want={z:1,x:.5,y:.5},wide={pos:new T.Vector3(),aim:new T.Vector3(.27,.44,0),half:1.3};
/* the middle of the picture always stays on the bench, so it can't be dragged off into the dark */
const edge={x:[0,1],y:[0,1]},keep=o=>{o.z=Math.max(1,Math.min(zoom.max,o.z));const h=.5/o.z;for(const q of["x","y"])o[q]=Math.max(h,Math.min(1-h,Math.max(edge[q][0],Math.min(edge[q][1],o[q]))))};
const upright=()=>{const w=root.clientWidth,h=root.clientHeight,low=w/h>=1.15&&h<520&&matchMedia("(pointer:coarse)").matches;root.classList.toggle("low",low);return low||w/h<1.15},head=root.querySelector("header");
const frame=k=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!narrow){if(cam.view)cam.clearViewOffset();return}const z=1+(zoom.z-1)*k,x=.5+(zoom.x-.5)*k,y=.5+(zoom.y-.5)*k;cam.setViewOffset(w,h,(x-.5/z)*w,(y-.5/z)*h,w/z,h/z)};
const fit=new ResizeObserver(()=>{narrow=upright();root.classList.toggle("narrow",narrow);root.style.setProperty("--head",head.offsetHeight+"px");if(!narrow){root.classList.remove("far");for(const i of items)if(i.ink)i.ink.q.visible=true}say(hot);const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);R.setPixelRatio(d);R.setSize(w,h,false);comp.setPixelRatio(d);comp.setSize(w,h);cam.aspect=w/h;cam.fov=narrow?46:T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(39))/Math.max(1.35,w/h)));cam.updateProjectionMatrix();
  if(narrow){const d=Math.max(2.75,wide.half/(Math.tan(T.MathUtils.degToRad(23))*cam.aspect));wide.pos.copy(home.pos).sub(home.aim).normalize().multiplyScalar(d).add(wide.aim);const back=Math.max(0,d-home.pos.distanceTo(home.aim));scene.fog.near=2.6+back;scene.fog.far=5.2+back;
    cam.clearViewOffset();cam.position.copy(wide.pos);cam.lookAt(wide.aim);cam.updateMatrixWorld();const p=new T.Vector3();edge.x=[1,0];edge.y=[1,0];for(const x of[-.85,1.4])for(const y of[0,.85])for(const z of[-.6,.5]){p.set(x,y,z).project(cam);const u=(p.x+1)/2,t=(1-p.y)/2;edge.x=[Math.min(edge.x[0],u),Math.max(edge.x[1],u)];edge.y=[Math.min(edge.y[0],t),Math.max(edge.y[1],t)]}keep(want);keep(zoom)}else{scene.fog.near=2.6;scene.fog.far=5.2}frame(1);next.place()});fit.observe(root);fit.observe(head);narrow=upright();

/* ---- pointer, labels, opening a project ---- */
const mouse=new T.Vector2(),look=new T.Vector2(),ray=new T.Raycaster();let hot=null,fly=null;
const hits=items.map(it=>{const s={larp:[.62,.6,.62],manta:[.6,.28,.46],turbomap:[.84,.5,.2],f1:[.48,.34,.24],flx4:[.52,.34,.4]}[it.id],q=new T.Mesh(new T.BoxGeometry(...s),new T.MeshBasicMaterial({visible:false}));q.position.y=it.id==="turbomap"?.33:it.id==="f1"?0:s[1]/2;q.userData.it=it;it.g.add(q);return q});
const note=document.getElementById("benchnote"),say=it=>note.textContent=!narrow?"":it?tags[it.id].dataset.say:"Tap a project. Pinch or use the buttons to zoom";
const heat=it=>{if(hot===it||fly)return;hot=it;say(it);for(const i of items){i.want=i===it?1:0;tags[i.id].classList.toggle("on",i===it)}canvas.style.cursor=it?"pointer":"";dirty()};
const find=e=>{const b=canvas.getBoundingClientRect();mouse.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(mouse,cam);return ray.intersectObjects(hits)[0]?.object.userData.it||null};
/* a fast sweep across the bench shouldn't set everything off: the mouse has to rest on a project for a moment */
let aimed=null,wait=0;const settle=it=>{if(it===aimed)return;aimed=it;clearTimeout(wait);if(it!==hot)wait=setTimeout(()=>heat(it),it?110:140)};
/* on a phone: one finger moves the picture, two fingers zoom it about the point between them */
const fingers=new Map;let down=null,pinch=null,dragged=false;
const zoomAt=(z,px,py)=>{const w=canvas.clientWidth,h=canvas.clientHeight,u=px/w-.5,v=py/h-.5,x=want.x+u/want.z,y=want.y+v/want.z;want.z=Math.max(1,Math.min(zoom.max,z));want.x=x-u/want.z;want.y=y-v/want.z;keep(want);buttons();dirty()};
const[less,more]=document.querySelectorAll("#zoom button"),buttons=()=>{less.disabled=want.z<=1.01;more.disabled=want.z>=zoom.max-.01};
less.onclick=()=>zoomAt(want.z/1.7,canvas.clientWidth/2,canvas.clientHeight/2);more.onclick=()=>zoomAt(want.z*1.7,canvas.clientWidth/2,canvas.clientHeight/2);buttons();
root.addEventListener("pointermove",e=>{const it=e.target===canvas?find(e):null;if(e.pointerType==="mouse"){look.copy(mouse);if(e.target===canvas)settle(it)}
  if(!narrow||!fingers.has(e.pointerId))return;const o=fingers.get(e.pointerId),b=canvas.getBoundingClientRect();fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size===2){const[p,q]=[...fingers.values()],l=Math.hypot(p.x-q.x,p.y-q.y),mx=(p.x+q.x)/2-b.left,my=(p.y+q.y)/2-b.top;if(pinch){want.x-=(mx-pinch.x)/b.width/want.z;want.y-=(my-pinch.y)/b.height/want.z;zoomAt(want.z*l/pinch.l,mx,my)}pinch={l,x:mx,y:my}}
  else if(fingers.size===1&&down&&(down.drag||Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)){down.drag=dragged=true;want.x-=(e.clientX-o.x)/b.width/want.z;want.y-=(e.clientY-o.y)/b.height/want.z;keep(want);dirty()}});
/* fingers count wherever they land, names and header included; after a drag or pinch, letting go over a name doesn't open it */
root.addEventListener("pointerdown",e=>{if(e.target.closest("#zoom"))return;if(!fingers.size)dragged=false;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});pinch=null;if(fingers.size>1){down=null;dragged=true}else down={x:e.clientX,y:e.clientY}});root.addEventListener("dragstart",e=>{if(narrow)e.preventDefault()});
const lift=e=>{if(!fingers.delete(e.pointerId))return;pinch=null;if(fingers.size)down={...[...fingers.values()][0],drag:true}};addEventListener("pointercancel",e=>{lift(e);if(!fingers.size)down=null});addEventListener("pointerup",e=>{lift(e);if(!down||fingers.size)return;const moved=down.drag||Math.hypot(e.clientX-down.x,e.clientY-down.y)>8;down=null;if(!moved&&e.target===canvas){const it=find(e);it?open(it):heat(null)}});
root.addEventListener("pointerleave",()=>{look.set(0,0);aimed=null;clearTimeout(wait);heat(null)});
function open(it){if(fly)return;clearTimeout(wait);const a=tags[it.id],go=a.getAttribute("href");heat(it);if(!go)return;if(calm){location.href=go;return}fly={it,t:0,from:cam.position.clone(),aim:aim.clone(),go};root.classList.add("flying")}
for(const it of items){const a=tags[it.id];a.addEventListener("pointerenter",e=>e.pointerType==="mouse"?settle(it):heat(it));a.addEventListener("focus",()=>{heat(it);if(narrow){Object.assign(want,{z:1,x:.5,y:.5});buttons();dirty()}});a.addEventListener("blur",()=>heat(null));a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(narrow&&dragged&&e.detail)return;open(it)})}
addEventListener("pageshow",e=>{if(e.persisted){fly=null;root.classList.remove("leaving","flying");hot=null;aimed=null;for(const i of items)i.want=0;fingers.clear();down=null;say(null);dirty()}});
const aim=home.aim.clone(),v=new T.Vector3(),eye=new T.Vector3();let last=0,sway=new T.Vector2();
if(shot)setTimeout(()=>heat(items.find(i=>i.id===shot)),0);
function step(now){requestAnimationFrame(step);if(!open.ready){last=now;return}const dt=Math.min((now-last)/1000,.05);last=now;const ease=1-Math.exp(-dt*7);
  let busy=Math.abs(look.x-sway.x)+Math.abs(look.y-sway.y)>.002||Math.abs(want.z-zoom.z)+Math.abs(want.x-zoom.x)+Math.abs(want.y-zoom.y)>.0006||fly;
  for(const i of items){const to=i.want&&!narrow?1:0;if(i.ink?.bw){const f=i.flip||0;i.flip=calm?to:to>f?Math.min(to,f+dt/.5):Math.max(to,f-dt/.5);if(i.flip!==f)busy=true}if(Math.abs(i.want-i.on)>.002||i.want)busy=true}
  larp.drift=(larp.drift||0)+dt;const seen=!calm&&larp.pose;if(!busy&&!need){if(!seen||now-(larp.last||0)<32)return}else if(need)need--;larp.last=now;
  sway.lerp(calm?look.set(0,0):look,1-Math.exp(-dt*4));if(narrow){const k=calm?1:fingers.size?1-Math.exp(-dt*28):1-Math.exp(-dt*9);for(const q in want)zoom[q]+=(want[q]-zoom[q])*k;keep(zoom);const far=zoom.z<2;root.classList.toggle("far",far);for(const i of items)if(i.ink)i.ink.q.visible=!far;frame(1)}
  for(const i of items){i.on+=(i.want-i.on)*(calm?1:ease);const k=i.on;i.spot.intensity=i.power*(1+(i===manta?.08:.4)*k);i.body.position.y=(i===larp?0:i.flatHover?.015:.055)*k;if(i.flatHover)i.body.position.z=.12*k;
    if(!calm){if(i.want)i.spin+=dt;const s=i.spin;if(i.turn){let y=i.body.rotation.y;if(i.want)y+=dt*.45*k;else{y=Math.atan2(Math.sin(y),Math.cos(y))*(1-ease*.6)}i.body.rotation.y=y}if(i.sway)i.body.rotation.y=i.sway*Math.sin(s*.8)*k;
      if(i.steer)i.body.rotation.z=.42*Math.sin(s*1.5)*k;if(i.jogs)i.jogs.forEach(j=>j.rotation.y=-s*3.4)}
    if(i.boards)for(const m of i.boards)m.lightMapIntensity=(m.userData.glow||1)*.42*(1+.15*k);if(i.beams){i.beams.uniforms.k.value=1+.3*k;i.beams.uniforms.time.value=i.spin*2}if(i.ink){const n=i.ink;for(const m of n.mats)m.color.setScalar(.42+.58*k);if(n.bw){const f=i.flip||0,e=f*f*(3-2*f);n.turn.rotation.x=n.flat-Math.PI*e;n.q.position.y=n.y+(n.flat?Math.sin(Math.PI*e)*n.bh*.55:0);const o=f>.02;n.hit.scale.set((o?Math.max(n.w,n.bw):n.w)+.03,o?Math.max(.12,n.bh+.02):.12,1)}}if(i.scr)i.scr.color.setScalar(.5+.06*k)}
  for(const l of shadows)l.shadow.needsUpdate=need>0||items.some(i=>(i.want||i.on>.002)&&Math.abs(i.g.position.x-l.target.position.x)<.8);
  if(fly){fly.t=Math.min(1,fly.t+dt/.95);const k=fly.t*fly.t*(3-2*fly.t),n=fly.it.near;v.set(...n).add(fly.it.g.position);cam.position.lerpVectors(fly.from,v,k*.8);v.copy(fly.it.g.position);v.y+=fly.it.tag[1]*.45;aim.lerpVectors(fly.aim,v,k);cam.lookAt(aim);if(narrow)frame(1-k);if(fly.t>.5)root.classList.add("leaving");if(fly.t===1){const g=fly.go;fly.go=null;if(g)location.href=g}}
  else{const q=narrow?wide:home;eye.copy(q.pos);aim.copy(q.aim);eye.x+=sway.x*.13;eye.y+=sway.y*.06;aim.x+=sway.x*.05;cam.position.copy(eye);cam.lookAt(aim)}
  /* resting on the stage lets the drive open up a little */
  if(larp.pose&&Math.abs(larp.on-(larp.open||0))>.002){larp.open=larp.on;larp.pose(.3*larp.on)}
  cam.updateMatrixWorld();project();comp.render();
  const W=canvas.clientWidth,H=canvas.clientHeight,at=()=>{v.project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
  for(const i of items){v.set(...i.tag);v.y+=i.body.position.y;i.g.localToWorld(v);const a=tags[i.id];let[x,y]=at();const out=narrow&&(x<0||x>W||y<0||y>H+10);if(narrow&&zoom.z<2){const h=a.offsetWidth/2+4;x=Math.max(h,Math.min(W-h,x))}a.style.transform=`translate(-50%,-100%) translate(${x.toFixed(1)}px,${(y+canvas.offsetTop).toFixed(1)}px)`;a.classList.toggle("off",out)}
}
const shadows=[];scene.traverse(o=>{if(o.isSpotLight)shadows.push(o)});for(const l of shadows)l.shadow.autoUpdate=false;requestAnimationFrame(step);
if(location.hash==='#export')window.BENCH={scene,items,root,next};
if(narrow)say(null)
/* once a visit, each project wakes in turn so it's clear they can be picked up */
let touched=calm||!!shot||!!location.hash;for(const n of["pointermove","pointerdown","keydown"])addEventListener(n,()=>touched=true,{once:true});
try{touched||=!!sessionStorage.woken}catch{}
const wave=async()=>{if(touched||narrow)return;try{sessionStorage.woken=1}catch{}for(const i of items){if(touched)break;i.want=1;dirty();await new Promise(r=>setTimeout(r,900));if(hot!==i)i.want=0}};
Promise.race([Promise.allSettled(jobs).then(()=>Promise.allSettled(jobs)),new Promise(r=>setTimeout(r,9000))]).then(()=>{open.ready=true;need=8;/* once everything is drawn, run every hover for a few hidden frames: the first one builds a shader that would otherwise stall it */
  let warm=5;const show=()=>{if(need)return requestAnimationFrame(show);if(warm-->0){for(const i of items)i.want=warm?1:0;if(!warm){for(const i of items){i.on=i.spin=0;i.body.rotation.z=0}need=3}return requestAnimationFrame(show)}root.classList.remove("wait");setTimeout(wave,1300)};show()});
})();
