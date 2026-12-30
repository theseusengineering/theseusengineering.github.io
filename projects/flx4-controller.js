/* The DDJ-FLX4's controls for the 3D rig. Every position and size is measured off the top-panel drawing in the maker's
   manual (400 dpi, 0.2258 mm a pixel, the same drawing the mounts were measured from); heights and lights are from my
   notes and video. Drawn from scratch: no maker's artwork or logos. Returns a group in mm, z up, front edge at y 0. */
/* live: the knobs, faders and wheels are separate pieces in out.live.move, and out.live.spot holds where each button is */
window.flx4Controller=(T,body,live=false)=>{
const K=.2258,X=p=>(p-15)*K-241,Y=p=>(1218-p)*K,MX=p=>X(p+723.8),D2=1394.6*K,TOP=40.3;
const out=new T.Group(),mats={},move={},spot={};let bins={};
const mat=(n,c,r=.6,m=0)=>mats[n]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),lit=(n,c)=>mats[n]=new T.MeshBasicMaterial({color:c,toneMapped:false});
mat("rubber","#17181a",.75);mat("black","#101113",.5);mat("grey","#34373b",.6);mat("pad","#26282b",.7);mat("line","#d9dcdf",.5);mat("dim","#7c8084",.6);mat("metal","#b9bec3",.3,.9);mat("plate","#2b2d30",.42,.25);
lit("amber","#f59a2c");lit("amberlow","#7a4a16");lit("green","#46e070");lit("off","#20352a");
/* everything of one material becomes one mesh, so the whole controller is a dozen draws */
const M=new T.Matrix4,put=(m,g,x=0,y=0,z=0,a=0)=>{if(live)m={amber:"grey",amberlow:"grey",green:"off"}[m]??m;/* no lamps lit: the recording only holds presses */g=g.index?g.toNonIndexed():g;g.applyMatrix4(M.makeRotationZ(a).setPosition(x,y,z));(bins[m]??=[]).push(g)};
const box=(x,y,z,r=.8)=>new T.RoundedBoxGeometry(x,y,z,2,Math.min(r,x/2-.01,y/2-.01,z/2-.01)),cyl=(a,b,h,n=36)=>new T.CylinderGeometry(a,b,h,n).rotateX(Math.PI/2),ring=(a,b,n=48)=>new T.RingGeometry(a,b,n);
function join(bins,to){for(const[n,gs]of Object.entries(bins)){let k=0;for(const g of gs)k+=g.attributes.position.count;const P=new Float32Array(k*3),N=new Float32Array(k*3);k=0;for(const g of gs){P.set(g.attributes.position.array,k);N.set(g.attributes.normal.array,k);k+=g.attributes.position.array.length;g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));const m=new T.Mesh(g,mats[n]);m.name=n;m.castShadow=!mats[n].isMeshBasicMaterial;m.receiveShadow=true;to.add(m)} return to}
/* build a piece about its own centre so it can turn or slide on its own */
const loose=(id,x,y,make)=>{if(!live||!id)return make(x,y);const keep=bins;bins={};make(0,0);const g=join(bins,new T.Group());bins=keep;g.position.set(x,y,0);out.add(g);move[id]=g};
const knob=(x,y,r,h=18,a=0,id)=>loose(id,x,y,(x,y)=>{put("rubber",cyl(r*.99,r*1.06,3.5),x,y,TOP+1.75);put("black",cyl(r*.72,r*.9,h-3.5,24),x,y,TOP+3.5+(h-3.5)/2);put("line",box(1.1,r*.72,.5,.2),x-Math.sin(a)*r*.36,y+Math.cos(a)*r*.36,TOP+h,a)});
const round=(x,y,r,m="black",h=2.4)=>{put("rubber",cyl(r+1.1,r+1.3,1.2),x,y,TOP+.6);put(m,cyl(r-.4,r,h),x,y,TOP+h/2)};
const key=(x,y,w,d,m="black")=>{put("rubber",box(w+1.6,d+1.6,1.4,.6),x,y,TOP+.5);put(m,box(w,d,2.6,.6),x,y,TOP+1.1)};
const fader=(x,y,w,d,h,a=0,id)=>loose(id,x,y,(x,y)=>{const s=a?[d,w]:[w,d];put("black",cyl(1.6,1.6,h-5,12),x,y,TOP+(h-5)/2);put("black",box(s[0],s[1],h-5,1.4),x,y,TOP+5+(h-5)/2);put("line",a?box(1,s[1]-1,.5,.2):box(s[0]-1,1,.5,.2),x,y,TOP+h)});
/* jog wheel: flat top, then a sloping rim with 24 finger dimples */
const jog=(x,id)=>loose(id,x,Y(533),(x,y)=>{const n=24,w=n*12,prof=[[67.5,0],[67.5,3],[67,5.2],[65.4,7.4],[63.4,9.6],[61.4,11.8],[59.6,13.4],[58,14.3],[56.5,14.7],[0,14.9]],P=[],I=[];
  for(let i=0;i<=w;i++){const a=i/w*Math.PI*2,c=Math.max(0,Math.cos(a*n));prof.forEach(([r,z],j)=>{const f=j>1&&j<8?Math.sin((j-1)/7*Math.PI)*Math.sqrt(c)*2.5:0;P.push(Math.cos(a)*(r-f),Math.sin(a)*(r-f),z-f*.45)})}
  const m=prof.length;for(let i=0;i<w;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;I.push(a,b,a+1);if(j<m-2)I.push(b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal;for(let j=0;j<m;j++){const a=j,b=w*m+j,v=[N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)],l=Math.hypot(...v);N.setXYZ(a,v[0]/l,v[1]/l,v[2]/l);N.setXYZ(b,v[0]/l,v[1]/l,v[2]/l)}
  put("plate",g,x,y,TOP+.4);put("black",cyl(71,71.4,1.2,96),x,y,TOP+.5);
  put("line",ring(23.2,24.1,72),x,y,TOP+15.36);put("line",ring(18.8,19.7,72),x,y,TOP+15.36);put("grey",ring(9.5,10,48),x,y,TOP+15.36);if(live)put("line",box(1.6,9,.3,.1),x,y+52,TOP+15.3)});
/* ---- both decks ---- */
for(const d of[0,1]){const o=d*D2;
  for(const p of[115,228])round(X(p)+o,Y(157),6.3,"amber",3);round(X(340)+o,Y(157),4.6);for(const p of[453,547])round(X(p)+o,Y(157),3.1);round(X(653)+o,Y(157),5.4,"amber",2.6);put("black",cyl(3.6,3.6,.3),X(653)+o,Y(157),TOP+2.7);
  jog(X(384)+o,"jog"+d);key(X(115)+o,Y(841),7,7);
  for(const[p,c]of[[961,"amberlow"],[1085,d?"green":"off"]]){const x=X(115)+o,y=Y(p);put("rubber",cyl(12.8,13,1.2,48),x,y,TOP+.6);put("black",cyl(10,10.4,2.6,48),x,y,TOP+1.3);put(c,ring(10.5,11.3,48),x,y,TOP+1.25);if(p>1000){const s=new T.Shape();s.moveTo(-3.2,-1.7);s.lineTo(-.4,0);s.lineTo(-3.2,1.7);put(c,new T.ShapeGeometry(s),x,y,TOP+2.65);for(const q of[1,2.6])put(c,new T.PlaneGeometry(.8,3.4),x+q,y,TOP+2.65)}}
  [236,335,433,531].forEach((p,i)=>{const x=X(p)+o;key(x,Y(908),17,6,i?"grey":"amber");
    [1009,1108].forEach((q,j)=>{const y=Y(q),on=!d||(j===0&&i===1);put("rubber",box(20.4,20.4,1.2,.5),x,y,TOP+.4);put(on&&!live?"amber":"dim",box(18.4,18.4,2.6,1.2),x,y,TOP+1);put("pad",box(16.2,16.2,3,1),x,y,TOP+1.2)})});
  put("black",box(2.4,66,.8,.3),X(653)+o,Y(975),TOP+.1);fader(X(653)+o,Y(975),17.4,9.5,13,0,"tempo"+d);
  Object.assign(spot,{["sync"+d]:[X(653)+o,Y(157),6.2],["loop"+d]:[X(340)+o,Y(157),5.4],["cue"+d]:[X(115)+o,Y(961),11.6],["play"+d]:[X(115)+o,Y(1085),11.6]});
  for(let i=0;i<8;i++)spot["pad"+d+i]=[X([236,335,433,531][i%4])+o,Y(i<4?1009:1108),18.6,18.6]}
/* ---- mixer ---- */
for(const[p,on]of[[270,0],[447,1]]){const x=MX(p);knob(x,Y(204),4.9,17,0,"trim"+on);[313,422,530,638].forEach((q,i)=>knob(x,Y(q),6.6,19,0,["hi","mid","low","cfx"][i]+on));spot["phones"+on]=[x,Y(749),15.6,7];
  key(x,Y(749),14.5,6,on?"amber":"grey");put("black",box(2.6,44,.8,.3),x,Y(930),TOP+.1);fader(x,on?Y(872):Y(1014),26,8.6,13,0,"vol"+on)}
spot.load0=[MX(214),Y(112),14.6,6.6];spot.load1=[MX(502),Y(112),14.6,6.6];spot.smart=[MX(105),Y(638),5.8];spot.fx=[MX(611),Y(1014),8];
out.live={move,spot,Y,TOP};
for(const p of[214,502])key(MX(p),Y(112),13.4,5.4);
knob(MX(359),Y(97),7.4,17);knob(MX(611),Y(204),6.6,17);knob(MX(105),Y(422),5.6,15);knob(MX(105),Y(771),5.6,15);knob(MX(105),Y(887),5.6,15,.6);knob(MX(611),Y(887),6.6,17);
round(MX(105),Y(638),5,"amber");put("black",cyl(3.8,3.8,.3),MX(105),Y(638),TOP+2.5);round(MX(105),Y(1014),5);
key(MX(611),Y(313),14.5,6,"grey");key(MX(611),Y(638),13.4,5.4);for(const p of[578,643])key(MX(p),Y(749),9,5.4);round(MX(611),Y(1014),7.2,"amber",3);
put("rubber",box(17,7.4,1,.4),MX(611),Y(530),TOP+.3);put("grey",box(7,5.4,4.5,.8),MX(604),Y(530),TOP+2.4);
for(const[p,n]of[[338,1],[378,3]])[347,384,422,460,497].forEach((q,i)=>put(4-i<n?"green":"off",box(2.3,6.8,.8,.3),MX(p),Y(q),TOP+.2));
put("black",box(47,2.4,.8,.3),MX(359),Y(1138),TOP+.1);fader(MX(359),Y(1138),21,9.4,13,1);
/* ---- back panel sockets, "DJ-left" distances from my notes ---- */
const back=(m,g,dj,z)=>put(m,g.rotateX(-Math.PI/2),dj-241,267,z+1.8);
back("black",cyl(5.5,5.5,8),117.7,14.7);back("metal",cyl(6.6,6.6,1.4),132.9,14.7);back("black",cyl(3.4,3.4,1.7),132.9,14.7);
for(const[p,c]of[[168,"#e8e8e8"],[179.9,"#c4202b"]]){mats[c]=new T.MeshStandardMaterial({color:c,roughness:.5});back(c,cyl(5.2,5.2,5),p,14.7);back("metal",cyl(4,4,10),p,14.7)}
for(const p of[298.2,318.2])back("metal",box(9.4,1,3.9,.4).rotateX(Math.PI/2),p,9.3);back("grey",box(6,1.4,8,.4).rotateX(Math.PI/2),273.8,14.5);
/* ---- printed lettering and lines, on one sheet over the top ---- */
const S=innerWidth<700?5:8,cv=document.createElement("canvas");cv.width=482*S;cv.height=267*S;const c=cv.getContext("2d");c.scale(S,S);
const px=x=>x+241,py=y=>267-y;c.textAlign="center";c.textBaseline="middle";c.strokeStyle=c.fillStyle="#d3d6d9";
const say=(s,x,y,h=2.5,w=600)=>{c.font=`${w} ${h}px Overpass,Arial,sans-serif`;c.fillText(s,px(x),py(y))};
const tag=(s,x,y,h=1.9)=>{c.font=`600 ${h}px Overpass,Arial,sans-serif`;const w=c.measureText(s).width+1.6;c.lineWidth=.22;c.strokeRect(px(x)-w/2,py(y)-1.5,w,3);c.fillText(s,px(x),py(y)+.1)};
const line=(x,y,u,v,w=.3)=>{c.lineWidth=w;c.beginPath();c.moveTo(px(x),py(y));c.lineTo(px(u),py(v));c.stroke()},arc=(x,y,r,a=2.36,w=.45)=>{c.lineWidth=w;c.beginPath();c.arc(px(x),py(y),r,-Math.PI/2-a,-Math.PI/2+a);c.stroke()};
c.save();c.globalAlpha=.28;for(const p of[742,1714.6])line(X(p),2,X(p),265,.4);c.restore();line(MX(188),Y(176),MX(188),Y(1066),.25);line(MX(529),Y(176),MX(529),Y(365),.25);
for(const o of[0,D2]){say("IN",X(115)+o,Y(104));say("OUT",X(228)+o,Y(104));say("4 BEAT/EXIT",X(340)+o,Y(114),2.3);say("CUE/LOOP CALL",X(500)+o,Y(114),2.3);say("MASTER",X(653)+o,Y(114),2.3);say("BEAT",X(653)+o,Y(157),1);
  line(X(150)+o,Y(157),X(194)+o,Y(157));line(X(264)+o,Y(157),X(314)+o,Y(157));line(X(474)+o,Y(157),X(526)+o,Y(157));
  tag("IN ADJ",X(115)+o,Y(214));tag("OUT ADJ",X(228)+o,Y(214));tag("ACTIVE",X(340)+o,Y(203));tag("DEL",X(453)+o,Y(203));tag("LOOP",X(500)+o,Y(183));tag("MEMORY",X(547)+o,Y(203));tag("TEMPO RANGE",X(653)+o,Y(203),1.8);
  tag("SHIFT",X(115)+o,Y(802));say("PLAY/PAUSE",X(115)+o,Y(1160));say("TEMPO",X(653)+o,Y(1158));
  ["KEYBOARD","PAD FX2","BEAT LOOP","KEY SHIFT"].forEach((s,i)=>tag(s,X([236,335,433,531][i])+o,Y(938),1.8));
  for(let i=0;i<13;i++)line(X(i%6?622:612)+o,Y(842+i*22),X(i%6?684:694)+o,Y(842+i*22),i%6?.22:.6);say("−",X(594)+o,Y(842),3);say("0",X(594)+o,Y(975),2.2);say("+",X(594)+o,Y(1107),3)}
for(const p of[270,447]){const x=MX(p);say("TRIM",x,Y(163));["HI","MID","LOW","CFX"].forEach((s,i)=>{const y=[313,422,530,638][i];say(s,x,Y(y-56));arc(x,Y(y),9.3);if(i<3){say("−26",MX(p-40),Y(y+41),1.9);say("+6",MX(p+38),Y(y+41),1.9)}});arc(x,Y(638),9.3,2.36,.9);say(p<300?"1":"2",x,Y(792),5,700);
  for(let i=0;i<11;i++)line(MX(p-51),Y(842+i*17.4),MX(p+51),Y(842+i*17.4),i%10?.22:.6)}
say("PERFORMANCE DJ CONTROLLER",MX(103),Y(190),1.5);say("DDJ-FLX4",MX(103),Y(221),4,700);say("MIC LEVEL",MX(105),Y(366));say("LOAD",MX(214),Y(82));say("LOAD",MX(502),Y(82));say("MASTER LEVEL",MX(611),Y(150),2.4);say("MIDI",MX(359),Y(260),1.9);
tag("FX SELECT",MX(105),Y(685));say("PHONES MIX",MX(105),Y(714),2.2);say("PHONES LEVEL",MX(105),Y(839),2.2);say("BEAT FX",MX(611),Y(422),3.4);say("1  2  1&2",MX(611),Y(495),2.3);say("FX SELECT",MX(611),Y(610),2.2);say("BEAT",MX(611),Y(720),2.4);tag("AUTO",MX(578),Y(778));tag("TAP",MX(643),Y(778));say("LEVEL/DEPTH",MX(611),Y(832),2.3);say("ON/OFF",MX(611),Y(963));tag("RELEASE FX",MX(611),Y(1067));
arc(MX(611),Y(204),9.3);arc(MX(611),Y(887),9.3);line(MX(150),Y(638),MX(225),Y(638));line(MX(318),Y(638),MX(398),Y(638));line(MX(272),Y(1090),MX(272),Y(1187),.6);line(MX(446),Y(1090),MX(446),Y(1187),.6);
const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
const sheet=new T.Mesh(new T.PlaneGeometry(482,267),new T.MeshStandardMaterial({map:tex,transparent:true,roughness:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sheet.position.set(0,133.5,TOP+.06);sheet.receiveShadow=true;out.add(sheet);
/* ---- join ---- */
join(bins,out);
if(body)out.add(body);return out};
