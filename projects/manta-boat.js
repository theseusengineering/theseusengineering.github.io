/* The two 3D views on the M.A.N.T.A. page, both drawn from one copy of the CAD model (manta-boat-model.js).
   #boat: the whole boat, turned by dragging sideways, pulled apart with a slider.
   #drop: the camera going down on 5 m of pole, seen from the side and close up. The motion is the project's own
   deployment study (fusion_build_deployment_study.py), with the ratios of the design:
   101.6 mm of pole per sprocket turn, 508 mm per drum turn, 40 worm turns per sprocket turn. */
(()=>{
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,$=id=>document.getElementById(id),PITCH=12.7,OUT=15*PITCH,MM=5000-OUT;   /* OUT: pole already below the sprockets when the camera is up; MM: how far it then travels */
const add=src=>new Promise((y,n)=>{const s=document.createElement("script");s.src=src;s.onload=y;s.onerror=n;document.head.append(s)});
let model;
const load=()=>model??=(async()=>{
  await Promise.all([window.T3||add("../bench/three-kit.js"),add("manta-boat-model.js")]);
  const m=window.MANTA_BOAT,raw=Uint8Array.from(atob(m.data),x=>x.charCodeAt(0)),b=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());m.data=0;
  const n=m.verts;let at=0;const take=(count,bytes)=>{const o=new Uint8Array(count*bytes);for(let j=0;j<bytes;j++)for(let i=0;i<count;i++)o[i*bytes+j]=b[at+j*count+i];at+=count*bytes;return o};
  const q=new Uint16Array(take(n,6).buffer);for(let i=3;i<q.length;i++)q[i]+=q[i-3];
  const pos=new Float32Array(n*3);for(let i=0;i<pos.length;i++)pos[i]=m.low[i%3]+q[i]/65535*m.span;
  const nrm=new Int8Array(take(n,3).buffer),col=Float32Array.from(take(n,3),v=>(v/255)**2.2),idx=new Uint32Array(take(m.indices,4).buffer);for(let i=0,l=0;i<idx.length;i++){l+=(idx[i]>>>1)^-(idx[i]&1);idx[i]=l}
  const eq=new Uint16Array(take(m.everts,6).buffer),ep=new Float32Array(eq.length);for(let i=0;i<eq.length;i++){if(i>2)eq[i]+=eq[i-3];ep[i]=m.low[i%3]+eq[i]/65535*m.span}
  const ei=new Uint32Array(take(m.eindices,4).buffer);for(let i=0,l=0;i<ei.length;i++){l+=(ei[i]>>>1)^-(ei[i]&1);ei[i]=l}
  return{pos:new T3.BufferAttribute(pos,3),nrm:new T3.BufferAttribute(nrm,3,true),col:new T3.BufferAttribute(col,3),idx:new T3.BufferAttribute(idx,1),epos:new T3.BufferAttribute(ep,3),eidx:new T3.BufferAttribute(ei,1),pieces:m.pieces};
})();

/* where things turn: x, z of each axle, and the gearing */
const AXLE={drumA:[-195,297.4],drumB:[115,297.4],sprA:[-68,361.7],sprB:[-12,361.7],reel:[1.9,475.7]};
const LINKS=419,R8=16.59,RD=508/2/Math.PI;
/* a pin u links past the point where the chain meets the pole; the project's deployment study uses the same path */
function pin(u,B,out){
  let x,y=0,z;
  if(u>=0){x=R8;z=-u*PITCH}
  else if(u>=-2){const a=Math.PI/2-u*Math.PI/4;x=R8*Math.sin(a);z=-R8*Math.cos(a)}
  else if(u>=-12){x=(u+2)*PITCH;z=R8}
  else{const p=(-u-12)*Math.PI/20;x=-127-RD*Math.sin(p);z=R8-RD+RD*Math.cos(p);y=-12*p/2/Math.PI}
  out[0]=B?-12-x:-68+x;out[1]=y;out[2]=361.7+z;return out;
}
function boat(d,close,R){
  const s=new T3.Scene(),g=new T3.Group(),parts=[],links=[];s.add(g);
  const solid=new T3.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.12,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),
    hull=new T3.MeshStandardMaterial({color:0x8fa3b2,roughness:.5,transparent:true,opacity:.3,depthWrite:false,side:T3.DoubleSide}),
    ghost=new T3.MeshStandardMaterial({color:0xc4ccd2,roughness:.6,transparent:true,opacity:.16,depthWrite:false}),
    ink=new T3.LineBasicMaterial({color:0x1d2630,transparent:true,opacity:.5}),faint=new T3.LineBasicMaterial({color:0x1d2630,transparent:true,opacity:.28});
  const room=new T3.PMREMGenerator(R);s.environment=room.fromScene(new T3.RoomEnvironment(),.04).texture;s.environmentIntensity=.5;room.dispose();
  for(const[start,count,glass,move,mech,fly,es,ec]of d.pieces){
    const q=new T3.BufferGeometry();q.setAttribute("position",d.pos);q.setAttribute("normal",d.nrm);q.setAttribute("color",d.col);q.setIndex(d.idx);q.setDrawRange(start,count);
    const lines=mat=>{const e=new T3.BufferGeometry();e.setAttribute("position",d.epos);e.setIndex(d.eidx);e.setDrawRange(es,ec);const l=new T3.LineSegments(e,mat);l.frustumCulled=false;return l};
    if(move.startsWith("link")){const m=new T3.InstancedMesh(q,solid,210);m.frustumCulled=false;links[+move[4]]=m;g.add(m);
      if(close&&ec){const l=lines(ink);l.isInstancedMesh=true;l.instanceMatrix=m.instanceMatrix;l.instanceColor=l.morphTexture=null;l.count=m.count;l.layers.set(1);g.add(l);m.lines=l}continue}
    const m=new T3.Mesh(q,glass===1?hull:glass===2&&close?ghost:solid);m.frustumCulled=false;m.renderOrder=glass?1:0;g.add(m);
    if(glass===2&&close){m.layers.set(1);const c=new T3.Mesh(q,solid);c.frustumCulled=false;c.layers.set(2);g.add(c);parts.push({m:c,move,fly})}
    else if(close)m.layers.set(mech||move==="pod"?0:2);
    parts.push({m,move,fly});
    if(ec){const l=lines(glass?faint:ink);l.renderOrder=glass?2:1;l.layers.mask=m.layers.mask;g.add(l);parts.push({m:l,move,fly})}
  }
  s.add(new T3.HemisphereLight(0xffffff,0x8a9299,1.25));
  for(const[x,y,z,i]of[[500,-900,1100,1.9],[-900,-300,500,.6],[200,900,600,.6]]){const l=new T3.DirectionalLight(0xffffff,i);l.position.set(x,y,z);s.add(l)}
  const f=[0,0,0],r=[0,0,0],M=new T3.Matrix4();
  /* down: mm the camera has gone down. e: 0 together, 1 pulled apart */
  const pose=(down,e)=>{
    const turn=down/101.6*2*Math.PI,drum=turn/5;
    for(const{m,move,fly}of parts){
      m.position.set(fly[0]*e,fly[1]*e,fly[2]*e);m.rotation.set(0,0,0);
      if(move==="pod")m.position.z-=down;
      const ax=AXLE[move];
      if(ax){const a=(move==="reel"?-.3*turn:move.startsWith("drum")?drum:turn)*(move.endsWith("B")?-1:1),c=Math.cos(a),q=Math.sin(a);
        m.rotation.y=a;m.position.x+=ax[0]-(c*ax[0]+q*ax[1]);m.position.z+=ax[1]-(c*ax[1]-q*ax[0]);if(move.startsWith("drum"))m.position.y+=drum/2/Math.PI*12}
      if(move==="worm"){const a=turn*40,c=Math.cos(a),q=Math.sin(a);m.rotation.z=a;m.position.x+=-40-(c*-40-q*21.1);m.position.y+=21.1-(q*-40+c*21.1)}
    }
    for(const B of[0,1])for(let k=0;k<LINKS;k++){
      const u=down/PITCH+15+B*.5-k;pin(u,B,f);pin(u-1,B,r);
      const dx=f[0]-r[0],dz=f[2]-r[2],l=Math.hypot(dx,dz),c=-dz/l,q=-dx/l,on=u<-11.5,
        ex=on?(B?190:-190)*e:0,ez=200*e,ey=0;
      M.set(c,0,q,r[0]+ex,0,1,0,r[1]+ey,-q,0,c,r[2]+ez,0,0,0,1);links[B*2+k%2].setMatrixAt(k>>1,M);
    }
    links.forEach((m,i)=>{m.count=i%2?209:210;m.instanceMatrix.needsUpdate=true;if(m.lines)m.lines.count=m.count});
  };
  return{s,g,pose,parts};
}
const renderer=(canvas,bg)=>{const r=new T3.WebGLRenderer({canvas,antialias:true});r.setClearColor(bg);r.toneMapping=T3.NeutralToneMapping;return r};
const ratio=()=>Math.min(devicePixelRatio||1,innerWidth<700?1.5:2);
const lost=(canvas,box)=>canvas.addEventListener("webglcontextlost",()=>box.classList.remove("live"));
/* fn when el first comes within reach of the screen */
const near=(el,fn)=>new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();fn()}},{rootMargin:"500px"}).observe(el);

/* ---- whole boat ---- */
near($("boat"),async()=>{const box=$("boat");try{
  const d=await load(),c=box.querySelector("canvas"),R=renderer(c,0xd9dcde),b=boat(d,false,R),cam=new T3.PerspectiveCamera(24,1,100,20000),slide=$("apart");
  const HOME=-.93;let az=HOME,to=HOME,e=0,W=0,H=0,busy=0;
  /* how far back the camera stands and how it is centred, so the boat fills the picture at every angle and every amount of pulling apart */
  const pts=[];for(const[start,count,,,,fly]of d.pieces)for(let i=0,n=Math.min(90,count);i<n;i++){const v=d.idx.array[start+Math.floor(i*count/n)]*3,a=d.pos.array;if(!d.pieces.find(p=>p[0]===start)[3].startsWith("link"))pts.push(a[v],a[v+1],a[v+2],...fly)}
  const EL=.5,A=72,ES=[0,.33,.67,1],TV=Math.tan(12*Math.PI/180);let table;
  const measure=aspect=>{table=ES.map(e=>{let L=[];for(let k=0;k<A;k++){const z=k/A*2*Math.PI,cz=Math.cos(z),sz=Math.sin(z),ce=Math.cos(EL),se=Math.sin(EL),TH=TV*aspect;let l=0,r=0,u=0,w=0;
      for(let i=0;i<pts.length;i+=6){const x=pts[i]+pts[i+3]*e,y=pts[i+1]+pts[i+4]*e,h=pts[i+2]+pts[i+5]*e-205,X=-sz*x+cz*y,Q=cz*x+sz*y,Y=-se*Q+ce*h,D=ce*Q+se*h;r=Math.max(r,X/TH+D);l=Math.max(l,-X/TH+D);u=Math.max(u,Y/TV+D);w=Math.max(w,-Y/TV+D)}
      L.push([Math.max((l+r)/2,(u+w)/2)*1.07,(r-l)/2*TH,(u-w)/2*TV])}
    const G=[];for(let k=0;k<A;k++){const o=[0,0,0];for(let j=-4;j<=4;j++){const q=L[(k+j+A)%A];for(const c of[1,2])o[c]+=q[c]/9}for(let j=-3;j<=3;j++){let hi=0;for(let i=-3;i<=3;i++)hi=Math.max(hi,L[(k+j+i+2*A)%A][0]);o[0]+=hi/7}G.push(o)}return G})};
  const look=(az,e)=>{const p=((az/2/Math.PI)%1+1)%1*A,k=Math.floor(p),f=p-k,E=Math.min(e*3,2.9999),i=Math.floor(E),g=E-i,at=j=>[0,1,2].map(c=>table[j][k%A][c]*(1-f)+table[j][(k+1)%A][c]*f),u=at(i),v=at(i+1);return u.map((x,c)=>x*(1-g)+v[c]*g)};
  const draw=()=>{if(b.last!==e){b.pose(0,e);b.last=e}
    const[far,sx,sy]=look(az,e),cz=Math.cos(az),sz=Math.sin(az),ce=Math.cos(EL),se=Math.sin(EL),t=[-sz*sx-se*cz*sy,cz*sx-se*sz*sy,205+ce*sy];cam.aspect=W/H;cam.position.set(t[0]+far*ce*cz,t[1]+far*ce*sz,t[2]+far*se);cam.up.set(0,0,1);cam.lookAt(...t);cam.updateProjectionMatrix();R.render(b.s,cam)};
  const step=()=>{const x=to-az,z=slide.value/100-e,k=calm?1:.16;az+=x*k;e+=z*k;if(Math.abs(x)<.0005)az=to;if(Math.abs(z)<.0005)e=slide.value/100;draw();busy=az!==to||e!==slide.value/100?requestAnimationFrame(step):0};
  const go=()=>{busy||=requestAnimationFrame(step)};
  new ResizeObserver(()=>{W=c.clientWidth;H=c.clientHeight;if(!W)return;R.setPixelRatio(ratio());R.setSize(W,H,false);measure(W/H);draw();box.classList.add("live")}).observe(c);
  let x0=null;c.addEventListener("pointerdown",v=>{x0=v.clientX;c.setPointerCapture(v.pointerId)});
  c.addEventListener("pointermove",v=>{if(x0===null)return;to-=(v.clientX-x0)/W*4.2;x0=v.clientX;go()});
  for(const k of["pointerup","pointercancel"])c.addEventListener(k,()=>x0=null);
  c.addEventListener("keydown",v=>{const k={ArrowLeft:.2,ArrowRight:-.2}[v.key];if(k){v.preventDefault();to+=k;go()}});
  slide.addEventListener("input",go);slide.disabled=false;c.tabIndex=0;lost(c,box);
}catch(x){console.warn("3D view not available:",x.message)}});

/* ---- camera going down ---- */
near($("drop"),async()=>{const box=$("drop");try{
  const d=await load(),c=box.querySelector("canvas"),[w1,w2]=box.querySelectorAll(".win"),R=renderer(c,0x0b0d0f),b=boat(d,true,R),slide=$("depth"),btn=$("lower"),out=$("depthnow"),marks=[...w1.querySelectorAll("b")];
  const side=new T3.OrthographicCamera(-1,1,1,-1,10,30000),near=new T3.PerspectiveCamera(22,1,100,9000),lines=new T3.Group(),SEA=162,yaw=-1.12;side.layers.enable(2);near.layers.enable(1);
  /* the cable that follows the camera down, and a ruler with a mark at every metre */
  const cable=new T3.Mesh(new T3.CylinderGeometry(3.75,3.75,1,12).rotateX(Math.PI/2),new T3.MeshStandardMaterial({color:0x222426}));cable.layers.set(2);b.g.add(cable);
  const water=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({color:0xb4d0de,depthTest:false,depthWrite:false}));water.renderOrder=-2;water.layers.set(2);
  const ink=new T3.MeshBasicMaterial({color:0x2c4654}),rail=new T3.Mesh(new T3.PlaneGeometry(1,1),ink);lines.add(rail);const ticks=[0,1,2,3,4,5].map(()=>{const m=new T3.Mesh(new T3.PlaneGeometry(1,1),ink);lines.add(m);return m});
  lines.traverse(m=>m.layers.set(2));b.s.add(water,lines);
  let mm=0,W=0,H=0,visible=false,raf=0,run=false,last=0,began=0,started=false;
  const rx=Math.sin(yaw),ry=-Math.cos(yaw),at=(m,s,z,w,h,back=0)=>{m.position.set(-rx*s+back*-Math.cos(yaw),-ry*s+back*-Math.sin(yaw),z);m.rotation.set(Math.PI/2,0,0);m.rotation.set(0,0,0);m.quaternion.copy(side.quaternion);m.scale.set(w,h,1)};
  function draw(){
    const o=c.getBoundingClientRect(),view=(el)=>{const r=el.getBoundingClientRect();return[r.left-o.left,o.bottom-r.bottom,r.width,r.height]};
    b.pose(mm,0);cable.scale.z=Math.max(mm,.01);cable.position.set(-90,0,190.6-mm/2);cable.visible=mm>1;
    R.setScissorTest(true);
    let[x,y,w,h]=view(w1),top=700,foot=-60-mm*1.03,spare=Math.max(0,2000*h/w-top+foot);top+=spare*.25;foot-=spare*.75;
    const tall=top-foot,wide=tall*w/h,mid=top-tall/2,px=tall/h;
    side.left=-wide/2-80;side.right=wide/2-80;side.top=tall/2;side.bottom=-tall/2;side.position.set(9000*Math.cos(yaw),9000*Math.sin(yaw),mid);side.up.set(0,0,1);side.lookAt(0,0,mid);side.updateProjectionMatrix();side.updateMatrixWorld();
    at(water,0,SEA-10000,wide*1.2,20000,3000);
    const sx=-wide/2-80+12*px;at(rail,sx,SEA-2500,1.5*px,5000);ticks.forEach((m,i)=>{at(m,sx+5*px,SEA-i*1000,11*px,1.5*px);marks[i].style.transform=`translate(${(sx+80+wide/2)/px+16}px,${(top-SEA+i*1000)/px}px) translateY(-50%)`;marks[i].style.visibility=(top-SEA+i*1000)/px<h-8?"":"hidden"});
    R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);R.setClearColor(0xe3e7e9);R.render(b.s,side);
    [x,y,w,h]=view(w2);near.aspect=w/h;near.fov=2*Math.atan(Math.tan(11*Math.PI/180)*Math.max(1,1.03/near.aspect))*180/Math.PI;near.position.set(210,-1500,640);near.up.set(0,0,1);near.lookAt(-40,-10,312);near.updateProjectionMatrix();
    R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);R.setClearColor(0xe3e7e9);R.render(b.s,near);
    const pole=((mm+OUT)/1000);out.textContent=pole.toFixed(2)+" m of pole";slide.setAttribute("aria-valuetext",pole.toFixed(1)+" metres of pole out");
  }
  const label=()=>{btn.textContent=run?"Pause":mm>=MM?"Raise it":"Lower it"};let way=1;
  const step=now=>{raf=0;if(run&&visible){const dt=Math.max(0,Math.min(50,now-last));last=now;mm=Math.max(0,Math.min(MM,mm+way*dt*.3*Math.min(1,.12+(now-began)/1400)));if(mm===(way>0?MM:0))run=false;slide.value=mm;label()}draw();if(run&&visible)go()};
  const go=()=>{raf||=requestAnimationFrame(step)};
  const play=()=>{run=!run;if(run){way=mm>=MM?-1:mm<=0?1:way;last=began=performance.now()}label();go()};
  btn.addEventListener("click",()=>{started=true;play()});slide.addEventListener("input",()=>{started=true;run=false;mm=+slide.value;if(mm>MM-2)mm=MM;way=1;label();go()});
  new ResizeObserver(()=>{W=c.clientWidth;H=c.clientHeight;if(!W)return;R.setPixelRatio(ratio());R.setSize(W,H,false);draw();box.classList.add("live")}).observe(c);
  new IntersectionObserver(e=>{visible=e[e.length-1].isIntersecting;if(visible&&!started&&!calm&&e[e.length-1].intersectionRatio>.6){started=true;play()}else if(visible&&run){last=performance.now();go()}},{threshold:[0,.65]}).observe(box);
  slide.max=MM;slide.disabled=btn.disabled=false;label();lost(c,box);
}catch(x){console.warn("3D view not available:",x.message)}});
})();
