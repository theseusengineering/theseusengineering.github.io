/* The L.A.R.P stage in a browser, with the real M.A.N.T.A. model.
   Same maths as the real one: for each board, face() is the perspective from the tracked eye onto that board,
   and lit() turns a spot on the board into its place in the final picture. On the desk the final picture is the
   projector's. Here it is what the visitor sees. Multiplied together they draw the model straight onto the boards. */
(()=>{
const c=document.getElementById("stage"),track=document.getElementById("track"),boom=document.getElementById("boom"),note=document.getElementById("stagenote"),view=document.getElementById("view"),inset=document.getElementById("sent");
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,HOME=[.8,.5],FLOOR=[499,557],WALL=493;
const g=c.getContext("webgl2",{antialias:true,alpha:false});
if(!g){note.textContent="This browser can't draw the interactive stage.";return}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
const mul=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,x,k)=>s+x*B[k][j],0))),flat=M=>new Float32Array([0,1,2,3].flatMap(j=>M.map(r=>r[j])));   /* rows in, columns out */
/* boards: corner at the origin, two edges, size, inward direction, colour */
const boards=[{u:[1,0,0],v:[0,1,0],w:FLOOR[0],h:FLOOR[1],n:[0,0,1],col:[.925,.935,.945]},{u:[0,1,0],v:[0,0,1],w:FLOOR[1],h:WALL,n:[1,0,0],col:[.80,.825,.845]},{u:[1,0,0],v:[0,0,1],w:FLOOR[0],h:WALL,n:[0,1,0],col:[.86,.88,.895]}];
const face=(b,e)=>{const n=20,f=6000,d=dot(b.n,e),W=[-b.n[0],-b.n[1],-b.n[2],dot(b.n,e)];
  const row=(a,s)=>{const k=dot(a,e);return W.map((w,i)=>2/s*(k*w+d*(i<3?a[i]:-k))-w)};
  return[row(b.u,b.w),row(b.v,b.h),W.map((w,i)=>(f+n)/(f-n)*w+(i===3?-2*f*n/(f-n):0)),W]};
const lit=(b,V)=>{const A=[0,1,2].map(i=>[b.w*b.u[i]/2,b.h*b.v[i]/2,0,(b.w*b.u[i]+b.h*b.v[i])/2]);A.push([0,0,0,1]);
  const Q=mul(V,A),near=Math.min(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>Q[3][0]*x+Q[3][1]*y+Q[3][3]));
  return[Q[0],Q[1],[0,0,near*.98,0],Q[3]]};
const eyeAt=([az,el])=>[190+1500*Math.cos(el)*Math.cos(az),210+1500*Math.cos(el)*Math.sin(az),110+1500*Math.sin(el)];
/* my stage's own light settings: 116 degrees round, 52 up, 1500 mm away, shadow strength 0.57 */
const LAMP=[238+1500*Math.cos(.9076)*Math.cos(2.0246),262+1500*Math.cos(.9076)*Math.sin(2.0246),1500*Math.sin(.9076)],SHADOW=.57,ID=[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]];
const see=(e,W,H)=>{const f=unit(sub([215,230,175],e)),r=unit(cross(f,[0,0,1])),u=cross(r,f),F=2.8*W/H,R=(a,k)=>[a[0]*k,a[1]*k,a[2]*k,-dot(a,e)*k];return[R(r,F*H/W),R(u,F),[0,0,0,0],R(f,1)]};
const make=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,"#version 300 es\nprecision highp float;"+s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);return p};
const flatP=make("uniform mat4 M;out vec2 q;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=p;gl_Position=M*vec4(p,0,1);}","in vec2 q;uniform vec3 col;uniform sampler2D shade;out vec4 o;void main(){float e=smoothstep(.985,1.,max(abs(q.x),abs(q.y))),s=0.;for(int i=0;i<24;i++){float r=sqrt((float(i)+.5)/24.),t=float(i)*2.39996;s+=textureLod(shade,q*.5+.5+r*.02*vec2(cos(t),sin(t)),1.).r;}o=vec4(col*(1.-.18*e)*(1.-SHADE*s/24.),1);}".replace("SHADE",SHADOW.toFixed(2)));
const partP=make("in vec3 p;in vec3 n;in vec3 k;in float a;uniform mat4 B,F;uniform vec3 low,place;uniform vec2 turn;uniform float span,size,apart;uniform vec3 fly[64];out vec4 cl;out vec3 N,C,X;void main(){vec3 m=(low+p*span+fly[int(a+.5)]*apart)*size;mat2 R=mat2(turn.x,turn.y,-turn.y,turn.x);X=vec3(R*m.xy,m.z)+place;N=vec3(R*n.xy,n.z);C=k;cl=F*vec4(X,1);gl_Position=B*cl;}",
"in vec4 cl;in vec3 N,C,X;uniform vec3 eye;uniform float glass;out vec4 o;void main(){if(cl.w<=0.||abs(cl.x)>cl.w||abs(cl.y)>cl.w)discard;if(glass<0.){o=vec4(1);return;}vec3 n=normalize(N),v=normalize(eye-X);if(dot(n,v)<0.)n=-n;float d=max(dot(n,normalize(vec3(.45,.3,.9))),0.),s=pow(max(dot(n,normalize(v+normalize(vec3(.45,.3,.9)))),0.),40.);vec3 b=glass>0.?vec3(.42,.53,.63):pow(C,vec3(.85))*.92+.05;o=vec4(b*(.42+.68*d)+.16*s,glass>0.?mix(.7,.2,abs(dot(n,v))):1.);}");
/* the shadow on each board: the model drawn flat from the lamp's position, softened when the board is drawn. It doesn't depend on
   the viewer, so it's only redrawn when the model changes */
const shade=boards.map(()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,4,g.R8,512,512);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.clear(g.COLOR_BUFFER_BIT);g.generateMipmap(g.TEXTURE_2D);return{t,f}});g.bindFramebuffer(g.FRAMEBUFFER,null);
let shaded=-1;
function shadows(){
  if(!D||shaded===pull)return;shaded=pull;pose(LAMP);g.viewport(0,0,512,512);g.disable(g.SCISSOR_TEST);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.clearColor(0,0,0,1);g.uniform1f(U(partP,"glass"),-1);
  boards.forEach((b,i)=>{g.bindFramebuffer(g.FRAMEBUFFER,shade[i].f);g.clear(g.COLOR_BUFFER_BIT);g.uniformMatrix4fv(U(partP,"B"),false,flat(ID));g.uniformMatrix4fv(U(partP,"F"),false,flat(face(b,LAMP).map((r,j)=>j===2?[0,0,0,0]:r)));for(const[a,n]of D.ranges)g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,a*4);g.bindTexture(g.TEXTURE_2D,shade[i].t);g.generateMipmap(g.TEXTURE_2D)});
  g.bindVertexArray(null);g.bindFramebuffer(g.FRAMEBUFFER,null);
}
function pose(from){
  const e=pull,s=.34+(.26-.34)*e,yaw=-.42;g.useProgram(partP);g.bindVertexArray(vao);
  g.uniform3fv(U(partP,"low"),D.low);g.uniform1f(U(partP,"span"),D.span);g.uniform1f(U(partP,"size"),s);g.uniform1f(U(partP,"apart"),e);g.uniform2f(U(partP,"turn"),Math.cos(yaw),Math.sin(yaw));g.uniform3f(U(partP,"place"),238,262,12);g.uniform3fv(U(partP,"eye"),from);g.uniform3fv(U(partP,"fly"),D.apart.flat());
}
const U=(p,n)=>g.getUniformLocation(p,n);let D=null,vao,angle=[...HOME],goal=[...HOME],touched=false,seen=false,dirty=true,pull=0,frozen=eyeAt(HOME);
async function load(){
  if(D||load.on)return;load.on=true;note.textContent="Loading the model…";
  try{
    await new Promise((y,n)=>{const s=document.createElement("script");s.src="manta-model.js";s.onload=y;s.onerror=n;document.head.append(s)});
    const m=window.MANTA,raw=Uint8Array.from(atob(m.data),x=>x.charCodeAt(0)),b=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());m.data=0;
    const n=m.verts;let at=0;const take=(count,bytes)=>{const o=new Uint8Array(count*bytes);for(let j=0;j<bytes;j++)for(let i=0;i<count;i++)o[i*bytes+j]=b[at+j*count+i];at+=count*bytes;return o};
    const pos=new Uint16Array(take(n,6).buffer);for(let i=3;i<pos.length;i++)pos[i]+=pos[i-3];
    const nrm=new Int8Array(take(n,3).buffer),col=take(n,3),grp=take(n,1),idx=new Uint32Array(take(m.indices,4).buffer);for(let i=0,l=0;i<idx.length;i++){l+=(idx[i]>>>1)^-(idx[i]&1);idx[i]=l}
    vao=g.createVertexArray();g.bindVertexArray(vao);
    for(const[name,data,size,type,norm]of[["p",pos,3,g.UNSIGNED_SHORT,true],["n",nrm,3,g.BYTE,true],["k",col,3,g.UNSIGNED_BYTE,true],["a",grp,1,g.UNSIGNED_BYTE,false]]){g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);const l=g.getAttribLocation(partP,name);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,size,type,norm,0,0)}
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,idx,g.STATIC_DRAW);g.bindVertexArray(null);D=m;note.textContent="";dirty=true;
  }catch(e){note.textContent="The model didn't load. Reload the page to try again."}
}
/* The real projector's solved position on my desk (stage mm to its 1920 x 1080 pixels), turned into clip space. */
const PROJ=(([a,b,w])=>[a.map((x,i)=>x/960-w[i]),b.map((y,i)=>w[i]-y/540),[0,0,0,0],w])([[-1689.831,1457.1482,-1155.9623,1828956.297],[1389.8122,109.7327,-1838.087,824649.3571],[-.68485754,-.51663721,-.51386393,2007.66773]]);
/* trim: share of the square's height the projector's 16:9 frame fills; the rest stays black */
function render(V,from,[x,y,W,H],back,flat1,trim=1){
  g.viewport(x,y,W,H);g.enable(g.SCISSOR_TEST);g.scissor(x,y,W,H);g.clearColor(...back,1);g.depthMask(true);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);const h=Math.round(H*trim);g.scissor(x,y+Math.round((H-h)/2),W,h);
  g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.useProgram(flatP);
  const L=boards.map(b=>lit(b,V));boards.forEach((b,i)=>{g.uniformMatrix4fv(U(flatP,"M"),false,flat(L[i]));g.uniform3fv(U(flatP,"col"),flat1||b.col);g.bindTexture(g.TEXTURE_2D,shade[i].t);g.drawArrays(g.TRIANGLE_STRIP,0,4)});
  if(!D)return;
  g.enable(g.DEPTH_TEST);pose(from);
  const F=boards.map(b=>flat(face(b,from))),B=L.map(flat);
  for(const glass of[0,1]){const[a,n]=D.ranges[glass];g.uniform1f(U(partP,"glass"),glass);if(glass){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false)}
    boards.forEach((b,i)=>{g.uniformMatrix4fv(U(partP,"B"),false,B[i]);g.uniformMatrix4fv(U(partP,"F"),false,F[i]);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,a*4)})}
  g.bindVertexArray(null);
}
/* the lit boards fill the middle two thirds of the projector's frame, so the square shows that part, uncut top to bottom */
const PART=.68,MID=-.049,SENT=[PROJ[0].map((x,i)=>(x-MID*PROJ[3][i])/PART),PROJ[1].map(y=>y*9/16/PART),PROJ[2],PROJ[3]];
function draw(){
  const eye=eyeAt(angle),from=track.checked?eye:frozen,k=c.width/c.clientWidth,o=c.getBoundingClientRect(),at=e=>{const q=e.getBoundingClientRect();return[(q.left-o.left)*k,(o.bottom-q.bottom)*k,q.width*k,q.height*k].map(Math.round)},a=at(view);shadows();
  g.disable(g.SCISSOR_TEST);g.clearColor(.043,.051,.059,1);g.clear(g.COLOR_BUFFER_BIT);
  render(see(eye,a[2],a[3]),from,a,[.086,.094,.102]);render(SENT,from,at(inset),[0,0,0],[1,1,1],9/16/PART);
}
const clamp=()=>{goal[0]=Math.max(.12,Math.min(1.45,goal[0]));goal[1]=Math.max(.2,Math.min(1.1,goal[1]))};
c.addEventListener("pointermove",e=>{touched=true;const v=view.getBoundingClientRect(),w=inset.getBoundingClientRect(),b=e.clientX>=w.left&&e.clientY>=w.top?w:v;goal=[.785-((e.clientX-b.left)/b.width-.5)*1.35,.58-((e.clientY-b.top)/b.height-.5)*.9];clamp()});
c.addEventListener("keydown",e=>{const m={ArrowLeft:[.08,0],ArrowRight:[-.08,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(!m)return;e.preventDefault();touched=true;goal=[goal[0]+m[0],goal[1]+m[1]];clamp()});
c.addEventListener("webglcontextlost",()=>{D=null;note.textContent="The 3D view stopped. Reload the page to bring it back."});
/* tracking off: the picture stays as it was, and the view glides low and round to the side so the stretching shows */
const who=view.querySelector("span");
track.onchange=()=>{dirty=true;who.textContent=track.checked?"What you see":"What someone else sees";if(track.checked)goal=[...HOME];else{touched=true;frozen=eyeAt(HOME);goal=[1.4,.2]}};
new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,2);c.width=c.clientWidth*d;c.height=c.clientHeight*d;dirty=true}).observe(c);
new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting)load()},{rootMargin:"600px"}).observe(c);
new IntersectionObserver(e=>seen=e[e.length-1].isIntersecting).observe(c);
requestAnimationFrame(function step(t){if(seen){
  if(!touched&&!calm)goal=[HOME[0]+.42*Math.sin(t/1700),HOME[1]+.12*Math.sin(t/2600)];
  const x=goal[0]-angle[0],y=goal[1]-angle[1],z=boom.value/100-pull;
  if(Math.abs(x)+Math.abs(y)>.0004){const r=calm?1:.09;angle=[angle[0]+x*r,angle[1]+y*r];dirty=true}
  if(Math.abs(z)>.0004){pull+=z*.18;dirty=true}
  if(dirty){dirty=false;draw()}}requestAnimationFrame(step)});
})();
