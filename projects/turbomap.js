/* The two working copies of the app. The paddle loads when it's near, plays when it's on screen and stops when it isn't. */
(()=>{const p=document.getElementById("tmpaddle"),a=document.getElementById("tmapp");let up=false,seen=false,near=false,map=false;const load=()=>{if(near&&map&&!p.src)p.src=p.dataset.src};/* the map goes first, so its first draw is smooth */setTimeout(()=>{map=true;load()},5000);const tell=()=>up&&p.contentWindow.postMessage(seen?"here":"away","*");
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){near=true;load();o.disconnect()}},{rootMargin:"700px"}).observe(p);
new IntersectionObserver(e=>{seen=e[e.length-1].intersectionRatio>.35;tell()},{threshold:[0,.35,.5]}).observe(p);
addEventListener("message",e=>{if(e.source===a.contentWindow&&e.data==="turbomap:ready")setTimeout(()=>{map=true;load()},600);if(e.source===p.contentWindow&&e.data==="turbomap:paddle"){up=true;tell()}})})();
/* A piece of TurboMap's real LiDAR ground in 3D, with its waterfall search running live.
   search() is the same method as the project's falls_detect.py: take the lowest ground near each mapped creek,
   walk downstream a metre at a time, and flag any place where the bed falls far enough within 10 m. */
(()=>{
const $=i=>document.getElementById(i),c=$("tmview"),note=$("tmnote"),pins=$("tmpins"),least=$("tmleast"),wipe=$("tmwipe"),pick=$("tmpick"),zoom=$("tmzoom"),pos=$("tmpos"),go=$("tmgo"),whole=$("tmcreek"),near=$("tmclose"),RUN=10;
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,g=c.getContext("webgl2",{antialias:true});
if(!g){note.textContent="This browser can’t draw the 3D ground.";return}
const mix=(a,b,t)=>a+(b-a)*t,hold=(v,a,b)=>Math.max(a,Math.min(b,v));
let W,H,M,Z,floor,creeks=[],hits=[],now=null,s=0,running=false,touched=false,ready=false,dirty=true,seen=false,charts=true;
let wait=0,cam=null,goal={x:0,y:-190,z:0,az:2.9,el:.68,d:4000};
const at=(x,z,A=Z)=>{const u=hold(x/M+(W-1)/2,0,W-1.001),v=hold(z/M+(H-1)/2,0,H-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*W+i;return mix(mix(A[k],A[k+1],a),mix(A[k+W],A[k+W+1],a),b)};
const program=(v,f)=>{const p=g.createProgram();for(const[t,x]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,"#version 300 es\nprecision highp float;precision highp int;"+x);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);const u={};return[p,n=>u[n]??=g.getUniformLocation(p,n)]};
const landP=program("uniform highp sampler2D high;uniform mat4 V;uniform vec3 q;out vec2 t;void main(){ivec2 S=textureSize(high,0),i=ivec2(gl_VertexID%S.x,gl_VertexID/S.x);float y=max(texelFetch(high,i,0).r,0.);t=(vec2(i)+.5)/vec2(S);gl_Position=V*vec4((vec2(i)-vec2(S-1)*.5)*q.x,y,1).xzyw;}",
"in vec2 t;uniform sampler2D face,sky;uniform float cut;out vec4 o;void main(){vec4 f=texture(face,t);vec2 n=f.xy*2.-1.;float up=sqrt(max(0.,1.-dot(n,n))),l=max(dot(vec3(n.x,up,n.y),normalize(vec3(-.55,.62,-.42))),0.),s=texture(sky,t).r;float a=f.z*90.;vec3 k=vec3(.80,.765,.70);if(gl_FragCoord.x<cut){k=a<8.?vec3(.18,.63,.26):a<18.?vec3(.84,.79,.25):a<30.?vec3(.91,.55,.16):a<45.?vec3(.78,.16,.12):vec3(.30,.09,.07);}k*=(.22+.95*l)*(.35+.65*s*s);k=mix(k,vec3(.12,.23,.31),smoothstep(.35,.65,f.w));o=vec4(k,1);}");
const wallP=program("in vec3 p;uniform mat4 V;out float y;void main(){y=p.y;gl_Position=V*vec4(p,1);}","in float y;out vec4 o;void main(){float b=step(.5,fract(y/20.));o=vec4(mix(vec3(.20,.185,.17),vec3(.225,.21,.19),b),1);}");
const lineP=program("in vec3 a,b;in vec2 k;in float f;uniform mat4 V;uniform vec2 px;uniform float wide,least;out float F;void main(){vec4 A=V*vec4(a,1),B=V*vec4(b,1);vec2 d=normalize((B.xy/B.w-A.xy/A.w)*px+1e-5);vec4 P=k.x>0.?B:A;F=f;P.xy+=vec2(-d.y,d.x)*k.y*(f>=least?wide*2.2:wide)/px*P.w;P.z-=.0012*P.w;gl_Position=P;}","in float F;uniform float least;uniform vec3 ink;out vec4 o;void main(){o=vec4(F>=least?vec3(.94,.50,.17):ink,1);}");
const dotP=program("uniform mat4 V;uniform vec3 p;uniform float r;void main(){gl_Position=V*vec4(p,1);gl_Position.z-=.004*gl_Position.w;gl_PointSize=r;}","out vec4 o;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;o=vec4(d>.36?vec3(.05,.06,.07):vec3(1),1);}");
const tex=(unit,inner,w,h,f,type,data,smooth)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+unit);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,inner,w,h,0,f,type,data);for(const e of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,e,g.CLAMP_TO_EDGE);if(smooth)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,smooth?g.LINEAR_MIPMAP_LINEAR:g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,smooth?g.LINEAR:g.NEAREST)};
let mesh,meshN,wall,wallN,line,lineN;
async function load(){
  if(load.on)return;load.on=true;note.textContent="Loading the ground…";
  try{
    await new Promise((y,n)=>{const e=document.createElement("script");e.src="turbomap-ground.js";e.onload=y;e.onerror=n;document.head.append(e)});
    const G=window.GROUND,raw=Uint8Array.from(atob(G.z),x=>x.charCodeAt(0)),b=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    W=G.w;H=G.h;M=G.m;const n=W*H;Z=new Float32Array(n);const I=new Int32Array(n);
    for(let j=0,i=0;j<H;j++)for(let x=0;x<W;x++,i++){const d=(b[i]|b[n+i]<<8)<<16>>16;I[i]=d+(x?I[i-1]:0)+(j?I[i-W]:0)-(x&&j?I[i-W-1]:0);Z[i]=I[i]*G.step}
    /* which way each spot faces, how steep it is, and whether it is water */
    const blur=A=>{const B=new Float32Array(n),C=new Float32Array(n);for(let j=0,i=0;j<H;j++)for(let x=0;x<W;x++,i++)B[i]=(A[x?i-1:i]+2*A[i]+A[x<W-1?i+1:i])/4;for(let j=0,i=0;j<H;j++)for(let x=0;x<W;x++,i++)C[i]=(B[j?i-W:i]+2*B[i]+B[j<H-1?i+W:i])/4;return C};
    const S=blur(Z),F=new Uint8Array(n*4),tilt=(A,i,x,j)=>[(A[x<W-1?i+1:i]-A[x?i-1:i])/(2*M),(A[j<H-1?i+W:i]-A[j?i-W:i])/(2*M)];
    for(let j=0,i=0;j<H;j++)for(let x=0;x<W;x++,i++){const[p,q]=tilt(Z,i,x,j),u=1/Math.sqrt(1+p*p+q*q),[e,f]=tilt(S,i,x,j);F[i*4]=127.5-p*u*127.5;F[i*4+1]=127.5-q*u*127.5;F[i*4+2]=Math.atan(Math.hypot(e,f))*162.3;F[i*4+3]=Z[i]<=.02?255:0}
    tex(0,g.R32F,W,H,g.RED,g.FLOAT,Z);tex(1,g.RGBA8,W,H,g.RGBA,g.UNSIGNED_BYTE,F,true);
    const im=new Image;im.src=G.sky;await im.decode();const k=document.createElement("canvas");k.width=im.width;k.height=im.height;const kx=k.getContext("2d");kx.drawImage(im,0,0);tex(2,g.RGBA8,k.width,k.height,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(kx.getImageData(0,0,k.width,k.height).data.buffer),true);
    /* triangles: every height on a computer, every second one on a phone */
    const q=matchMedia("(pointer:coarse)").matches||innerWidth<700?2:1,cols=[],rows=[];for(let x=0;x<W-1;x+=q)cols.push(x);cols.push(W-1);for(let y=0;y<H-1;y+=q)rows.push(y);rows.push(H-1);
    const T=new Uint32Array((cols.length-1)*(rows.length-1)*6);let e=0;for(let y=0;y<rows.length-1;y++)for(let x=0;x<cols.length-1;x++){const A=rows[y]*W+cols[x],B=rows[y]*W+cols[x+1],C=rows[y+1]*W+cols[x],D=rows[y+1]*W+cols[x+1];T[e++]=A;T[e++]=C;T[e++]=B;T[e++]=B;T[e++]=C;T[e++]=D}
    mesh=g.createVertexArray();g.bindVertexArray(mesh);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,T,g.STATIC_DRAW);meshN=e;
    const w=[],edge=(L)=>{for(let i=0;i<L.length-1;i++){const[p,r]=[L[i],L[i+1]].map(([x,y])=>[(x-(W-1)/2)*M,Math.max(Z[y*W+x],0),(y-(H-1)/2)*M]);w.push(...p,...r,p[0],-60,p[2],p[0],-60,p[2],...r,r[0],-60,r[2])}};
    edge(cols.map(x=>[x,0]));edge(cols.map(x=>[x,H-1]));edge(rows.map(y=>[0,y]));edge(rows.map(y=>[W-1,y]));
    wall=g.createVertexArray();g.bindVertexArray(wall);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(w),g.STATIC_DRAW);wallN=w.length/3;const l=g.getAttribLocation(wallP[0],"p");g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,0,0);
    /* lowest ground within about 10 m of every spot */
    const R=Math.round(10/M),low=(A,step,count,len)=>{const B=new Float32Array(n);for(let r=0;r<count;r++){const o=step===1?r*W:r;for(let i=0;i<len;i++){let m=1e9;for(let t=Math.max(0,i-R);t<=Math.min(len-1,i+R);t++){const v=A[o+t*step];if(v<m)m=v}B[o+i*step]=m}}return B};
    floor=low(low(Z.map(v=>Math.max(v,0)),1,H,W),W,W,H);
    const L=[];
    creeks=G.creeks.map((p,id)=>{const x=[],y=[],d=[];let sum=0;for(let i=0;i<p.length-2;i+=2){const m=Math.max(1,Math.floor(Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1])));for(let t=0;t<m;t++){const X=mix(p[i],p[i+2],t/m),Y=mix(p[i+1],p[i+3],t/m);if(x.length)sum+=Math.hypot(X-x[x.length-1],Y-y[y.length-1]);x.push(X);y.push(Y);d.push(sum)}}
      const raw=x.map((X,i)=>Math.max(at(X,y[i]),0)),bed=[];x.forEach((X,i)=>bed.push(Math.min(i?bed[i-1]:1e9,at(X,y[i],floor))));
      const ahead=(i,r)=>{let j=i;while(j<d.length-1&&d[j+1]<=d[i]+r)j++;return bed[i]-bed[j]},drop=d.map((_,i)=>ahead(i,RUN)),mark=new Float32Array(d.length);
      drop.forEach((v,i)=>{for(let j=i;j<d.length&&d[j]<=d[i]+RUN;j++)mark[j]=Math.max(mark[j],v)});
      const f=x.map((X,i)=>{let m=0;for(let t=-1;t<2;t++)for(let u=-1;u<2;u++)m=Math.max(m,at(X+t*M,y[i]+u*M));return[X,Math.min(m,raw[i]+4)+.6,y[i]]});
      /* the drawn line follows the ground under the mapped creek, which falls a little after the bed does: carry the orange on to the foot of the drop */
      const paint=mark.slice();drop.forEach((v,i)=>{if(v<3)return;let j=near_({d},d[i]+RUN);const foot=bed[j]+1.5;while(j<d.length&&d[j]<=d[i]+45&&f[j][1]>foot){j++;if(j<d.length)paint[j]=Math.max(paint[j],v)}});
      for(let i=0;i<f.length-1;i++)for(const[a,b]of[[0,-1],[0,1],[1,-1],[1,-1],[0,1],[1,1]])L.push(...f[i],...f[i+1],a,b,paint[i]);
      return{id,x,y,d,raw,bed,drop,ahead,len:d[d.length-1]}});
    line=g.createVertexArray();g.bindVertexArray(line);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(L),g.STATIC_DRAW);lineN=L.length/9;
    for(const[name,z,o]of[["a",3,0],["b",3,12],["k",2,24],["f",1,32]]){const l=g.getAttribLocation(lineP[0],name);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,z,g.FLOAT,false,36,o)}g.bindVertexArray(null);
    G.z=G.sky=0;ready=true;note.textContent="";search();const best=hits.reduce((a,b)=>b.fall>a.fall?b:a);select(best.creek,best.creek.d[best.b]);cam={...goal};if(!calm)cam.az+=.9;c.dataset.ready=1;$("tmbox").classList.add("on");
  }catch(e){console.error(e);note.textContent="The ground didn’t load. Reload the page to try again."}
}
function search(){
  const D=+least.value;hits=[];for(const k of creeks){let last=-1e9;k.drop.forEach((v,i)=>{if(v<D||k.d[i]-last<40)return;last=k.d[i];let b=i;for(let j=i;j<k.d.length&&k.d[j]<=k.d[i]+30;j++)if(k.drop[j]>k.drop[b])b=j;hits.push({creek:k,i,b,fall:k.ahead(i,30)})})}
  const top=Math.max(...hits.map(h=>h.fall));hits.sort((a,b)=>b.fall-a.fall);
  pins.replaceChildren(...hits.map(h=>{const e=document.createElement("span");e.textContent=h.fall.toFixed(0)+" m";e.onclick=()=>visit(h);h.pin=e;return e}));
  const keep=pick.selectedIndex>0?pick.value:"";pick.replaceChildren(new Option("Choose a drop",""),...hits.map(h=>new Option((h.fall===top&&h.fall>30?"Refuge Bay falls, ":"A drop of ")+h.fall.toFixed(1)+" m",h.creek.id+"/"+h.i)));pick.value=keep;if(pick.selectedIndex<0)pick.value="";
  $("tmcount").textContent=D+" m";$("tmfound").textContent=hits.length===1?"1 place flagged":hits.length+" places flagged";dirty=charts=true;
}
/* stand downstream of a spot, looking back up at it */
const facing=(k,m)=>{const i=near_(k,m-25),j=near_(k,m+55);return Math.atan2(k.x[j]-k.x[i],k.y[j]-k.y[i])};
const near_=(k,m)=>{let a=0,b=k.d.length-1;while(a<b){const q=a+b>>1;k.d[q]<m?a=q+1:b=q}return a};
const turnTo=a=>{while(a-goal.az>Math.PI)a-=2*Math.PI;while(a-goal.az<-Math.PI)a+=2*Math.PI;goal.az=a};
function visit(h){touched=true;running=false;label();select(h.creek,h.creek.d[h.b]);pick.value=h.creek.id+"/"+h.i;look(h)}
function look(h){const k=h.creek,i=h.i;turnTo(facing(k,k.d[i])+.35);Object.assign(goal,{x:k.x[i],y:k.bed[i]-h.fall/2,z:k.y[i],el:.3,d:330})}
function select(k,m){now=k;pos.max=Math.floor(k.len);s=hold(m,0,k.len);pos.value=s;dirty=charts=true}
const label=()=>{go.textContent=running?"Pause":"Follow the creek"};
least.oninput=search;wipe.oninput=()=>dirty=true;
zoom.oninput=()=>{touched=true;goal.d=6200*Math.pow(130/6200,zoom.value/100);if(!now||running)return;const i=near_(now,s),t=hold((4000-goal.d)/2600,0,1);goal.x=now.x[i]*t;goal.z=now.y[i]*t;goal.y=mix(-190,now.bed[i],t)};
{const l=$("tmcut");let on=false;l.addEventListener("pointerdown",e=>{on=true;l.setPointerCapture(e.pointerId);e.preventDefault()});l.addEventListener("pointermove",e=>{if(!on)return;const b=c.getBoundingClientRect();wipe.value=hold((e.clientX-b.left)/b.width*100,0,100);dirty=true});for(const t of["pointerup","pointercancel"])l.addEventListener(t,()=>on=false)}
pick.onchange=()=>{touched=true;const h=hits.find(h=>h.creek.id+"/"+h.i===pick.value);if(h)visit(h);};
$("tmall").onclick=()=>{touched=true;running=false;label();pick.value="";turnTo(2.9);Object.assign(goal,{x:0,y:-190,z:0,el:.68,d:4000});dirty=true};
pos.oninput=()=>{running=false;label();s=+pos.value;dirty=charts=true};
go.onclick=()=>{if(!ready)return;touched=true;running=!running;if(running){wait=0;pick.value="";const own=hits.filter(h=>h.creek===now).map(h=>now.d[h.b]);if(!own.some(m=>m>s+20)||s<Math.min(...own)-240)s=own.length?Math.max(0,Math.min(...own)-220):s>now.len-60?0:s}label();if(running&&c.getBoundingClientRect().top<-40)$("tmbox").scrollIntoView({behavior:calm?"auto":"smooth",block:"start"});if(running&&!calm)Object.assign(goal,{el:.38,d:Math.min(goal.d,420)});dirty=true};
/* turn it: drag, one finger sideways, two fingers to zoom, or arrow keys */
const touch=new Map;let gap=0;
c.addEventListener("pointerdown",e=>{touch.set(e.pointerId,e);if(e.pointerType==="mouse")e.preventDefault(),c.focus({preventScroll:true});c.setPointerCapture(e.pointerId);gap=0});
c.addEventListener("pointermove",e=>{const o=touch.get(e.pointerId);if(!o)return;touched=true;touch.set(e.pointerId,e);
  if(touch.size===2){const[a,b]=[...touch.values()],l=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(gap)goal.d=hold(goal.d*gap/l,130,6200);gap=l;return}
  goal.az-=(e.clientX-o.clientX)*.006;goal.el=hold(goal.el+(e.clientY-o.clientY)*.005,.08,1.5)});
for(const t of["pointerup","pointercancel"])c.addEventListener(t,e=>{touch.delete(e.pointerId);gap=0});
c.addEventListener("keydown",e=>{const m={ArrowLeft:[.12,0,1],ArrowRight:[-.12,0,1],ArrowUp:[0,.08,1],ArrowDown:[0,-.08,1],"+":[0,0,.85],"=":[0,0,.85],"-":[0,0,1.18]}[e.key];if(!m||e.metaKey||e.ctrlKey)return;e.preventDefault();touched=true;goal.az+=m[0];goal.el=hold(goal.el+m[1],.08,1.5);goal.d=hold(goal.d*m[2],130,6200)});
{let down=false;const drag=e=>{const b=whole.getBoundingClientRect();running=false;label();s=hold((e.clientX-b.left-LEFT)/(b.width-LEFT-RIGHT),0,1)*now.len;pos.value=s;dirty=charts=true};
whole.addEventListener("pointerdown",e=>{if(!ready)return;down=true;whole.setPointerCapture(e.pointerId);drag(e)});whole.addEventListener("pointermove",e=>down&&drag(e));for(const t of["pointerup","pointercancel"])whole.addEventListener(t,()=>down=false)}
c.addEventListener("webglcontextlost",()=>{ready=false;note.textContent="The 3D view stopped. Reload the page to bring it back."});
function draw(){
  const w=c.width,h=c.height,k=w/c.clientWidth,f=1/Math.tan(.31)*(w<h*1.66?w/h/1.66:1),{az,el,d}=cam;
  let e=[cam.x+d*Math.cos(el)*Math.sin(az),cam.y+d*Math.sin(el),cam.z+d*Math.cos(el)*Math.cos(az)];
  if(Math.abs(e[0])<W*M/2&&Math.abs(e[2])<H*M/2)e[1]=Math.max(e[1],at(e[0],e[2])+12);
  const F=[cam.x-e[0],cam.y-e[1],cam.z-e[2]],l=Math.hypot(...F);F.forEach((_,i)=>F[i]/=l);const r=Math.hypot(F[0],F[2]),R=[-F[2]/r,0,F[0]/r],U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]],o=a=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);
  const n=Math.max(4,d*.05),z=12000,q=(z+n)/(z-n),x=f*h/w,V=new Float32Array([R[0]*x,U[0]*f,F[0]*q,F[0],R[1]*x,U[1]*f,F[1]*q,F[1],R[2]*x,U[2]*f,F[2]*q,F[2],o(R)*x,o(U)*f,o(F)*q-2*z*n/(z-n),o(F)]);
  g.viewport(0,0,w,h);g.clearColor(.086,.094,.102,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);
  const cut=w*wipe.value/100;
  g.useProgram(landP[0]);g.uniformMatrix4fv(landP[1]("V"),false,V);g.uniform3f(landP[1]("q"),M,0,0);g.uniform1i(landP[1]("high"),0);g.uniform1i(landP[1]("face"),1);g.uniform1i(landP[1]("sky"),2);g.uniform1f(landP[1]("cut"),cut);g.bindVertexArray(mesh);g.drawElements(g.TRIANGLES,meshN,g.UNSIGNED_INT,0);
  g.useProgram(wallP[0]);g.uniformMatrix4fv(wallP[1]("V"),false,V);g.bindVertexArray(wall);g.drawArrays(g.TRIANGLES,0,wallN);
  g.useProgram(lineP[0]);g.uniformMatrix4fv(lineP[1]("V"),false,V);g.uniform2f(lineP[1]("px"),w/2,h/2);g.uniform1f(lineP[1]("wide"),1.6*k);g.uniform1f(lineP[1]("least"),+least.value);g.uniform3f(lineP[1]("ink"),.20,.52,.95);g.bindVertexArray(line);g.drawArrays(g.TRIANGLES,0,lineN);
  const i=near_(now,s);g.useProgram(dotP[0]);g.uniformMatrix4fv(dotP[1]("V"),false,V);g.uniform3f(dotP[1]("p"),now.x[i],now.raw[i]+1.5,now.y[i]);g.uniform1f(dotP[1]("r"),15*k);g.bindVertexArray(null);g.drawArrays(g.POINTS,0,1);
  /* name tags stand over their drop and hide behind hills, or behind the tag of a bigger drop */
  const cw=c.clientWidth,ch=c.clientHeight,taken=[];
  for(const p of hits){const X=p.creek.x[p.i],Y=p.creek.bed[p.i]+2,Q=p.creek.y[p.i],D=V[3]*X+V[7]*Y+V[11]*Q+V[15],sx=((V[0]*X+V[4]*Y+V[8]*Q+V[12])/D+1)/2*cw,sy=(1-(V[1]*X+V[5]*Y+V[9]*Q+V[13])/D)/2*ch;
    let clear=D>0&&sx>20&&sx<cw-24&&sy>40&&sy<ch;const shown=clear;for(let t=.05;clear&&t<.97;t+=.02){const a=mix(e[0],X,t),b=mix(e[2],Q,t);if(Math.abs(a)<W*M/2&&Math.abs(b)<H*M/2&&at(a,b)>mix(e[1],Y,t)+5)clear=false}
    if(clear&&taken.some(([a,b])=>Math.abs(a-sx)<44&&Math.abs(b-sy)<20))clear=false;if(clear)taken.push([sx,sy]);p.pin.className=clear?"":"far";p.pin.style.visibility=shown?"":"hidden";if(shown)p.pin.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`}
  $("tmcut").style.cssText=`left:${hold(cut/k,1,c.clientWidth-1)}px;visibility:visible`;$("tmbare").hidden=wipe.value>88;$("tmsteep").hidden=wipe.value<12;
}
const LEFT=44,RIGHT=12,INK="#a9b0b7",RULE="#32383e";
function chart(){
  const i=near_(now,s),D=+least.value,k=Math.min(devicePixelRatio||1,2),set=v=>{const w=v.clientWidth,h=v.clientHeight;if(v.width!==Math.round(w*k)){v.width=Math.round(w*k)}if(v.height!==Math.round(h*k))v.height=Math.round(h*k);const x=v.getContext("2d");x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,w,h);x.font="14px Overpass,Arial,sans-serif";return[x,w,h]};
  {const[x,w,h]=set(whole),top=Math.ceil(Math.max(...now.raw)/20)*20||20,px=m=>LEFT+m/now.len*(w-LEFT-RIGHT),py=v=>h-30-v/top*(h-54);
   x.fillStyle=INK;x.strokeStyle=RULE;x.textAlign="right";for(let v=0;v<=top;v+=top>80?40:20){x.beginPath();x.moveTo(LEFT,py(v));x.lineTo(w-RIGHT,py(v));x.stroke();x.fillText(v,LEFT-8,py(v)+5)}
   x.textAlign="left";x.fillText("Height, m",LEFT,14);const st=now.len>1200?500:now.len>500?200:100;for(let m=0;m<now.len;m+=st){x.textAlign=!m?"left":px(m)>w-RIGHT-20?"right":"center";x.fillText(m?m:"0 m along the creek",px(m),h-8);if(!m)m=now.len>900?st:st}
   x.beginPath();x.moveTo(px(0),py(0));now.d.forEach((m,j)=>x.lineTo(px(m),py(now.raw[j])));x.lineTo(px(now.len),py(0));x.fillStyle="#24282c";x.fill();
   x.lineWidth=2;x.strokeStyle="#3d8fe8";x.beginPath();now.d.forEach((m,j)=>j?x.lineTo(px(m),py(now.bed[j])):x.moveTo(px(m),py(now.bed[j])));x.stroke();
   x.lineWidth=5;x.strokeStyle="#e07a2a";now.drop.forEach((v,j)=>{if(v<D)return;x.beginPath();x.moveTo(px(now.d[j]),py(now.bed[j]));for(let t=j;t<now.d.length&&now.d[t]<=now.d[j]+RUN;t++)x.lineTo(px(now.d[t]),py(now.bed[t]));x.stroke()});
   x.lineWidth=1;x.strokeStyle="#e9ecef";x.beginPath();x.moveTo(px(s),20);x.lineTo(px(s),py(0));x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(px(s),py(now.bed[i]),6,0,7);x.fill()}
  {const[x,w,h]=set(near),q=h/58,j=near_(now,now.d[i]+RUN),drop=now.bed[i]-now.bed[j],mid=now.bed[i]-Math.min(drop,30)/2,px=m=>w/2+(m-s-5)*q,py=v=>h/2-(v-mid)*q,hit=drop>=D;
   const a=near_(now,s-w/q/2-8),b=near_(now,s+w/q/2+16);x.beginPath();x.moveTo(0,h);x.lineTo(0,py(now.raw[a]));for(let t=a;t<=b;t++)x.lineTo(px(now.d[t]),py(now.raw[t]));x.lineTo(w,py(now.raw[b]));x.lineTo(w,h);x.fillStyle="#24282c";x.fill();
   x.lineWidth=3;x.strokeStyle="#3d8fe8";x.beginPath();for(let t=a;t<=b;t++)t>a?x.lineTo(px(now.d[t]),py(now.bed[t])):x.moveTo(px(now.d[t]),py(now.bed[t]));x.stroke();
   x.strokeStyle=x.fillStyle=hit?"#f0924a":"#e9ecef";x.lineWidth=2;const X=px(s),Y=px(s+RUN),T=py(now.bed[i]),B=py(now.bed[j]);x.beginPath();x.moveTo(X,T);x.lineTo(Y,T);x.lineTo(Y,B);x.stroke();x.beginPath();x.arc(X,T,6,0,7);x.fill();
   x.textAlign="center";x.fillText("10 m",(X+Y)/2,T-10);if(drop>.5){x.textAlign="left";x.font="600 18px Overpass,Arial,sans-serif";x.fillText(drop.toFixed(1)+" m",Y+10,hold((T+B)/2+6,18,h-10))}
   const own=hits.find(h=>h.creek===now&&s>=now.d[h.i]-1&&s<=now.d[h.i]+30);const say=drop<.05?"The bed is level here.":"The bed falls "+drop.toFixed(1)+" m in the next 10 m"+(hit?", so it gets flagged."+(own?" The whole drop is "+own.fall.toFixed(1)+" m over 30 m.":""):".");$("tmread").textContent=say;pos.setAttribute("aria-valuetext",Math.round(s)+" m along the creek. "+say)}
}
const size=()=>{const d=Math.min(devicePixelRatio||1,2);c.width=Math.round(c.clientWidth*d);c.height=Math.round(c.clientHeight*d);dirty=charts=true},ro=new ResizeObserver(size);ro.observe(c);ro.observe(whole);
new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting)load()},{rootMargin:"700px"}).observe(c);new IntersectionObserver(e=>seen=e[e.length-1].isIntersecting).observe($("tmbox"));
let then=0;requestAnimationFrame(function step(t){const dt=Math.min(.05,(t-then)/1000);then=t;if(ready&&seen){
  if(running){const i=near_(now,s),close=now.drop.slice(Math.max(0,i-25),i+45).some(v=>v>=+least.value);const was=s;if(wait>0)wait-=dt;else{s+=dt*(close?14:90);if(hits.some(h=>h.creek===now&&now.d[h.b]>was&&now.d[h.b]<=s))wait=1.6}
    if(s>=now.len){s=now.len;running=false;label();const own=hits.filter(h=>h.creek===now).sort((a,b)=>b.fall-a.fall)[0];if(own&&!calm)look(own)}pos.value=s;charts=dirty=true;
    if(!calm&&running){const j=near_(now,s);goal.x=now.x[j];goal.z=now.y[j];goal.y=now.bed[j]+8;const a=facing(now,s)+.35;let v=a-goal.az;v=Math.atan2(Math.sin(v),Math.cos(v));goal.az+=v*dt*.9}}
  const r=calm?1:1-Math.exp(-dt*(running?3.5:touch.size?16:3));let moved=0;for(const k in goal){const v=goal[k]-cam[k];if(Math.abs(v)>(k==="az"||k==="el"?.0005:.05)){cam[k]+=v*r;moved=1}}
  if(moved){dirty=true;if(document.activeElement!==zoom)zoom.value=100*Math.log(goal.d/6200)/Math.log(130/6200)}
  if(dirty){dirty=false;draw()}if(charts){charts=false;chart()}}requestAnimationFrame(step)});
document.fonts?.ready.then(()=>charts=true);
})();
