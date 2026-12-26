// 疆域页。芯片用 WebGL2 画，字用二维画布画在上面。
(function(){'use strict';
const M=window.MAP,$=i=>document.getElementById(i),DW=M.W,DH=M.H;
const C=M.C.map((c,i)=>({i,k:c[0],n:c[1],y:c[2],who:c[3],pl:c[4],src:c[5],g:c[6],say:c[7],s:c[8],down:c[9],pend:c[10],x:c[11],yy:c[12],w:c[13],h:c[14],px:c[15],py:c[16],dep:[],kid:[]}));
const G=M.G.map((g,i)=>({i,n:g[0],en:g[1],say:g[2],tex:g[3],x:g[4],y:g[5],w:g[6],h:g[7],c:C.filter(c=>c.g===i)}));
const K={};C.forEach(c=>K[c.k]=c);
const E=M.E.map((e,i)=>{const a=C[e[0]],b=C[e[1]];a.kid.push(b);b.dep.push(a);let x=e[2],y=e[3];const P=[[x,y]];for(let j=4;j<e.length;j++){const v=e[j],d=v>>1;if(v&1)y+=d;else x+=d;P.push([x,y])}return{i,a,b,P}});
const T=y=>c=>c.y<=y;
C.forEach(c=>{c.turing=[...c.who.matchAll(/\^(\d+)/g)].map(m=>+m[1]);c.people=c.who.replace(/\^\d+/g,'');c.id='0x'+c.i.toString(16).toUpperCase().padStart(3,'0')});
const PL={美:'美国',英:'英国',法:'法国',德:'德国',苏:'苏联',俄:'俄国',中:'中国',台:'中国台湾',日:'日本',加:'加拿大',以:'以色列',荷:'荷兰',瑞:'瑞士',典:'瑞典',挪:'挪威',芬:'芬兰',意:'意大利',奥:'奥地利',捷:'捷克斯洛伐克',比:'比利时',土:'土耳其',澳:'澳大利亚',韩:'韩国',印:'印度',希:'古希腊',阿:'阿拔斯王朝',国:'多国或不明'};
const SRC={学:['大学与研究所','#3f7fd6'],企:['公司','#e08a2b'],军:['军方与政府','#6f8f3a'],个:['单干','#d64b7c'],众:['社区协作','#22a39a'],标:['标准组织','#8a6bd1']};
const SELF='annealing lee astar eda array hash quicksort heapsort mergesort dijkstra graph-euler linkedlist stack c python javascript optimizer llvm ssa regalloc gcc wasm lr bnf float boole leibniz-bin turing universal edvac i4004 x86 cache pipeline branch multicore dram cmos mosfet ic planar transistor linux unix pipe unixfs virtualmem timesharing interrupt container git github cathedral freelicense npm web browser cgi dns tcpip packet ethernet congestion tls rsa ecc aes sha dh cdn unicode ascii raster bezier shader gpu zbuffer huffman lz77 dct jpeg entropy gui mouse multitouch hypertext subroutine structured unittest codeagent toolagent transformer attention backprop gpt2 rlhf reasoning risc riscv cloud'.split(' ');
SELF.forEach(k=>{if(K[k])K[k].self=1});
let mode='g',year=2026,sel=null,selG=null,path=null,route=null,tab='yr';
// ---- 薄膜干涉：每国一层厚度，邻国差得越远越好
const film=(d,ct=1)=>[650,540,455].map(l=>.5-.5*Math.cos(4*Math.PI*1.46*d*ct/l));
const DS=[88,118,150,178,205,232,262,292,322,352,384];
const touch=(a,b)=>a.x<b.x+b.w+3&&b.x<a.x+a.w+3&&a.y<b.y+b.h+3&&b.y<a.y+a.h+3;
G.slice().sort((a,b)=>b.w*b.h-a.w*a.h).forEach(g=>{let best=-1,bd=0;DS.forEach((d,i)=>{const f=film(d);let m=9;G.forEach(o=>{if(o.d!=null){const q=film(o.d),e=Math.hypot(f[0]-q[0],f[1]-q[1],f[2]-q[2]);m=Math.min(m,touch(g,o)?e*.8:e*2.5+.25)}});m+=((g.i*7+i*3)%5)*.01;if(m>best){best=m;bd=d}});g.d=bd});
const rgb=(a,m=1)=>'rgb('+a.map(v=>Math.round(255*Math.min(1,Math.max(0,(.16+.8*v)*m)))).join()+')';
G.forEach(g=>g.col=rgb(film(g.d)));
// ---- WebGL
const cv=$('gl'),lab=$('lab'),L=lab.getContext('2d');const gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:/shot/.test(location.search)});
let dpr=1,VW=1,VH=1,view={x:DW/2,y:DH/2,z:1},fitz=1,light=[.35,.3],lightT=[.35,.3];
const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 q;layout(location=1)in vec4 r;layout(location=2)in vec4 m;layout(location=3)in vec4 t;layout(location=4)in vec4 s;
uniform vec4 V;uniform vec2 S;out vec2 p,w;flat out vec4 R,A,T,U;void main(){p=q*r.zw;w=r.xy+p;R=r;A=m;T=t;U=s;vec2 c=(w-V.xy)*V.z/S*2.;gl_Position=vec4(c.x,-c.y,0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp usampler2D;in vec2 p,w;flat in vec4 R,A,T,U;uniform vec4 V;uniform vec2 LT;uniform float yr,tm;uniform usampler2D B;uniform sampler2D LV;out vec4 o;
float h1(vec2 a){vec3 q=fract(vec3(a.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 film(float d,float c){return .5-.5*cos(4.*3.14159*1.46*d*c/vec3(650.,540.,455.));}
float vis(float s,float px){return smoothstep(1.5,5.,s/px);}
void main(){float px=1./V.z;
 if(A.x<0.){ // 裸片底子
  vec2 e=min(w,vec2(${DW}.,${DH}.)-w);float b=min(e.x,e.y);vec3 c=vec3(.135,.12,.17);float ln=max(vis(4.,px),.3);c+=.03*ln*step(.5,fract(w.x/4.));
  if(b<11.){c=vec3(.36,.29,.16);vec2 k=w;float s=(e.x<e.y)?k.y:k.x;float a=fract(s/13.);float pad=step(.16,a)*step(a,.84)*step(2.4,b)*step(b,9.6);c=mix(c*.55,vec3(.98,.8,.4)*(.8+.25*sin(s*.11+LT.x*5.)),pad);}
  o=vec4(c,1);return;}
 float on=clamp((yr-A.z)/U.x+.0,0.,1.);
 vec2 e=min(p,R.zw-p);float b=min(e.x,e.y);
 float g=1.1;if(b<g*.5){discard;}
 vec2 lp=(w-vec2(LT.x*${DW}.,LT.y*${DH}.))/900.;float ct=1./sqrt(1.+.22*dot(lp,lp));
 vec3 bare=vec3(.165,.15,.2)+.035*step(b,1.2)*vis(1.2,px)+.012*step(.5,fract(w.y/3.));
 if(yr<A.z){o=vec4(bare,1);return;}
 float st=mod(A.y,8.);
 // 粗分块
 vec2 gs=st<1.?vec2(9.,5.):st<2.?vec2(6.,6.):st<3.?vec2(4.,15.):st<4.?vec2(7.,7.):st<5.?vec2(14.,4.):st<6.?vec2(8.,8.):st<7.?vec2(5.,9.):vec2(11.,7.);
 vec2 gi=floor(p/gs);float rn=h1(gi+A.w*17.);if(rn>.55&&st!=1.&&st!=5.){gi.x=floor(gi.x*.5);rn=h1(gi*3.1+A.w);gs.x*=2.;}
 vec2 f=(p-gi*gs);vec2 fe=min(f,gs-f);float fb=min(fe.x,fe.y);
 float d=T.w+ (h1(vec2(A.w,3.))-.5)*16.+(rn-.5)*30.;
 vec3 c=film(d,ct);
 // 中等：标准单元行 / 位片
 float v1=vis(1.6,px);vec2 r1=st==2.||st==6.?p.yx:p;float row=floor(r1.y/1.6);float cw=1.2+2.6*h1(vec2(row,A.w));float cc=floor(r1.x/cw+h1(vec2(row,9.))*7.);float k=h1(vec2(cc,row)+A.w*5.);
 if(st==1.||st==5.){vec2 z=floor(p/vec2(1.6,1.2));k=mod(z.x+z.y,2.)*.55+.2;}
 float mid=mix(.5,k,v1);c=film(d+(mid-.5)*46.*v1,ct);
 c*=.80+.34*mid;
 float gapv=vis(1.6,px);c*=1.-.42*gapv*step(fract(r1.y/1.6),.16);
 // 细：说明文字的比特
 float v2=vis(.5,px);if(v2>0.&&A.x>=0.){vec2 in_=p-2.6;vec2 sz=R.zw-5.2;if(in_.x>0.&&in_.y>0.&&in_.x<sz.x&&in_.y<sz.y){float P=.5;int cols=int(sz.x/P);ivec2 ij=ivec2(in_/P);int n=int(U.y)*8;int id=ij.y*cols+ij.x;if(ij.x<cols){id=id%n;uint by=texelFetch(B,ivec2(id>>3,int(A.x)),0).r;float bit=float((by>>uint(7-(id&7)))&1u);vec2 q=abs(fract(in_/P)-.5);float dot_=smoothstep(.36,.26,max(q.x,q.y));vec3 rom=mix(vec3(.10,.08,.13),mix(vec3(.26,.2,.24),vec3(1.,.83,.42),bit),dot_);c=mix(c,rom,v2*.86);}}}
 // 边缘与高光
 float ed=vis(1.4,px);c*=1.-.45*ed*step(b,1.3);c+=.16*ed*step(1.3,b)*step(b,1.75)*step(p.x+p.y,(R.z+R.w)*.5);
 float fl=vis(3.,px);c*=1.-.33*fl*smoothstep(.5,.15,fb);
 float sp=pow(max(0.,1.-abs(dot(normalize(vec2(.8,.6)),lp)-.0)*1.7),6.);c=c*(.80+.10*sp)+.10+.05*sp;
 c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.76);
 if(T.x>=0.){float l=dot(c,vec3(.35,.45,.2));c=T.xyz*(.35+1.15*l);}
 // 活的屏幕
 if(U.z>=0.){vec2 z=(p-(R.zw-vec2(U.w))*.5)/U.w;if(z.x>-.03&&z.y>-.03&&z.x<1.03&&z.y<1.03){vec3 s=vec3(.05,.04,.08);if(z.x>=0.&&z.y>=0.&&z.x<=1.&&z.y<=1.){vec2 t=(vec2(mod(U.z,8.),floor(U.z/8.))+clamp(z,.004,.996))/vec2(8.,4.);s=texture(LV,t).rgb;}c=s;}}
 float fade=smoothstep(0.,1.,on);c=mix(c*1.4+.12,c,fade);
 o=vec4(c*mix(1.,.33,A.w<0.?1.:fract(A.w)>.9999?1.:0.),1);
 o.rgb*=T.x<-1.5?.30:1.;}`;
const VL=`#version 300 es
precision highp float;layout(location=0)in vec2 q;layout(location=1)in vec4 r;layout(location=2)in vec4 m;uniform vec4 V;uniform vec2 S;uniform float hw;out float dd,sd;flat out vec4 A;void main(){vec2 a=r.xy,b=r.zw,d=normalize(b-a),n=vec2(-d.y,d.x);float w=max(hw,.55/V.z);vec2 P=mix(a-d*w,b+d*w,q.x)+n*(q.y*2.-1.)*w;dd=m.y+q.x*length(b-a);sd=q.y*2.-1.;A=m;vec2 c=(P-V.xy)*V.z/S*2.;gl_Position=vec4(c.x,-c.y,0,1);}`;
const FL=`#version 300 es
precision highp float;in float dd,sd;flat in vec4 A;uniform float yr,tm;uniform vec4 col;uniform float pulse;out vec4 o;void main(){if(yr<A.x)discard;float s=.75+.35*sd;vec3 c=col.rgb*s;float a=col.a;if(pulse!=0.){float f=fract((dd*pulse)/90.-tm*.55);float g=smoothstep(.80,.98,f)*step(f,.985);c+=g*vec3(.9);}o=vec4(c*a,a);}`;
function prog(v,f){const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)});gl.linkProgram(p);const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
let PC,PW,vaoC,bufC,arr,vaoW,nW,vaoS,bufS,texB,texL,liveCv,liveCtx,NI=C.length+1;
const ST=15;const LIVE=window.LIVE||{};const liveK=Object.keys(LIVE).filter(k=>K[k]).slice(0,32);liveK.forEach((k,i)=>K[k].live=i);
function initGL(){if(!gl)return;PC=prog(VS,FS);PW=prog(VL,FL);
 const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
 const mk=(b,cols)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<cols;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,cols*16,i*16);gl.vertexAttribDivisor(i+1,1)}return v};
 bufC=gl.createBuffer();arr=new Float32Array(NI*16);vaoC=mk(bufC,4);
 const W=[];E.forEach(e=>{let d=0;for(let j=1;j<e.P.length;j++){const a=e.P[j-1],b=e.P[j];W.push(a[0],a[1],b[0],b[1],Math.max(e.a.y,e.b.y),d,e.i,0);d+=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])}});nW=W.length/8;
 const bw=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bw);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(W),gl.STATIC_DRAW);vaoW=mk(bw,2);bufS=gl.createBuffer();vaoS=mk(bufS,2);
 const enc=new TextEncoder(),by=new Uint8Array(256*C.length);C.forEach(c=>{const s=enc.encode(c.n+c.y+c.say);c.nb=Math.min(256,s.length);by.set(s.subarray(0,256),c.i*256)});
 texB=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texB);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8UI,256,C.length,0,gl.RED_INTEGER,gl.UNSIGNED_BYTE,by);[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(f=>gl.texParameteri(gl.TEXTURE_2D,f,gl.NEAREST));
 texL=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texL);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(f=>gl.texParameteri(gl.TEXTURE_2D,f,gl.CLAMP_TO_EDGE));
 liveCv=document.createElement('canvas');liveCv.width=512;liveCv.height=256;liveCtx=liveCv.getContext('2d',{willReadFrequently:true});recolor()}
const hex=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)/255);
const ERA=[[-400,'#8d8478','1800 年以前'],[1800,'#a56a3a','1800–1935'],[1936,'#c4892a','1936–1955'],[1956,'#8a9a30','1956–1969'],[1970,'#3f9a5c','1970–1984'],[1985,'#2a93a8','1985–1999'],[2000,'#4a6cd0','2000–2014'],[2015,'#c348a0','2015–2026']];
const era=y=>ERA.filter(e=>y>=e[0]).pop();
function tint(c){if(mode==='g')return null;if(mode==='y')return hex(era(c.y)[1]);if(mode==='s')return hex(SRC[c.src][1]);if(mode==='t')return c.turing.length?[.98,.74,.2]:[.36,.34,.42];if(mode==='z')return c.self?[.25,.85,.8]:[.34,.32,.4]}
function lit(c){if(route)return route.set.has(c);if(sel)return c===sel||sel.up.has(c)||sel.dn.has(c);if(selG)return c.g===selG.i;return true}
function recolor(){if(!gl)return;arr.set([0,0,DW,DH,-1,0,0,0,0,0,0,0,1,1,-1,0],0);C.forEach((c,i)=>{const t=tint(c),dim=!lit(c),o=16*(i+1);const lw=Math.min(c.w,c.h)-5;
 arr.set([c.x,c.yy,c.w,c.h,i,c.g*3%7,c.y,(c.i*.6180339)%1*.99,...(t?(dim?t.map(v=>v*.3):t):[dim?-2:-1,0,0]),G[c.g].d,Math.max(1.5,(c.y<1900?40:3)),c.nb,c.live==null?-1:c.live,lw],o)});
 gl.bindBuffer(gl.ARRAY_BUFFER,bufC);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.DYNAMIC_DRAW)}
let nUp=0,nDn=0;
function wires(){nUp=nDn=0;if(!gl)return;const W=[];const add=(e,sgn)=>{let tot=0;for(let j=1;j<e.P.length;j++)tot+=Math.abs(e.P[j][0]-e.P[j-1][0])+Math.abs(e.P[j][1]-e.P[j-1][1]);let d=0;for(let j=1;j<e.P.length;j++){const a=e.P[j-1],b=e.P[j];W.push(a[0],a[1],b[0],b[1],Math.max(e.a.y,e.b.y),d,e.i,0);d+=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])}};
 if(route){E.forEach(e=>{if(route.set.has(e.a)&&route.set.has(e.b))add(e)});nDn=W.length/8}
 else if(sel){E.forEach(e=>{if((e.b===sel||sel.up.has(e.b))&&sel.up.has(e.a))add(e)});nUp=W.length/8;E.forEach(e=>{if((e.a===sel||sel.dn.has(e.a))&&sel.dn.has(e.b))add(e)});nDn=W.length/8-nUp}
 gl.bindBuffer(gl.ARRAY_BUFFER,bufS);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(W.length?W:8),gl.DYNAMIC_DRAW)}
function reach(c,f,dep){const S=new Set();let l=[c];for(let i=0;i<dep;i++){const n=[];l.forEach(v=>v[f].forEach(u=>{if(!S.has(u)&&u!==c){S.add(u);n.push(u)}}));l=n}return S}
// ---- 视图
function size(){const r=lab.parentNode.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);const ow=VW;VW=r.width;VH=r.height;[cv,lab].forEach(c=>{c.width=Math.round(VW*dpr);c.height=Math.round(VH*dpr)});const nf=fit();if(Math.abs(view.z-fitz)<.01||ow===1){fitz=nf;home(0)}else fitz=nf;tlDraw();need()}
const mob=()=>VW<560;
function fit(){return mob()?Math.min((VW-16)/DW*1.9,(VH-84)/DH):Math.min((VW-36)/DW,(VH-104)/DH)}
function home(t){go(DW/2,DH/2-(mob()?2:14)/fitz,fitz,t)}
let fly=null;function go(x,y,z,t=600){if(!t||matchMedia('(prefers-reduced-motion:reduce)').matches){view={x,y,z};fly=null}else fly={a:{...view},b:{x,y,z},t0:performance.now(),t};need()}
const clampV=()=>{view.z=Math.max(fitz*.7,Math.min(40,view.z));view.x=Math.max(-40,Math.min(DW+40,view.x));view.y=Math.max(-40,Math.min(DH+40,view.y))};
const toD=(X,Y)=>[(X-VW/2)/view.z+view.x,(Y-VH/2)/view.z+view.y],toS=(x,y)=>[(x-view.x)*view.z+VW/2,(y-view.y)*view.z+VH/2];
const pick=(X,Y)=>{const[x,y]=toD(X,Y);return C.find(c=>x>=c.x&&x<c.x+c.w&&y>=c.yy&&y<c.yy+c.h&&c.y<=year)};
let dirty=1,last=0,lastLive=0;function need(){dirty=1}
function liveStep(now){let any=0;const sp=now-lastLive>70;if(sp)lastLive=now;const z=view.z;liveK.forEach((k,i)=>{const c=K[k];if(c.y>year)return;const[sx,sy]=toS(c.x,c.yy);if(sx>VW||sy>VH||sx+c.w*z<0||sy+c.h*z<0)return;any=1;if(sp||!c.im){const l=LIVE[k];if(!c.im){c.im=liveCtx.createImageData(64,64);c.im.data.fill(255);c.stt=l.init()}window.PX(c.im.data);l.step(c.stt);liveCtx.putImageData(c.im,(i%8)*64,(i>>3)*64);c.fresh=1}});
 if(sp&&any){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texL);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,liveCv)}return sp&&any}
function frame(now){requestAnimationFrame(frame);if(fly){let t=Math.min(1,(now-fly.t0)/fly.t);const e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,A=fly.a,B=fly.b;const z=Math.exp(Math.log(A.z)+(Math.log(B.z)-Math.log(A.z))*e);const k=Math.abs(B.z-A.z)<1e-6?e:(1/z-1/A.z)/(1/B.z-1/A.z);view={x:A.x+(B.x-A.x)*k,y:A.y+(B.y-A.y)*k,z};if(t>=1)fly=null;dirty=1}
 if(playing)tick(now);const dl=[lightT[0]-light[0],lightT[1]-light[1]];if(Math.hypot(...dl)>.002){light[0]+=dl[0]*.08;light[1]+=dl[1]*.08;dirty=1}
 if(document.hidden)return;const lv=gl&&liveStep(now);if(sel||route)dirty=1;if(!dirty&&!lv)return;if(gl)draw(now);if(dirty){labels()}if(runC)runBig();dirty=0}
function draw(now){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.902,.914,.91,1);gl.clear(gl.COLOR_BUFFER_BIT);const V=[view.x,view.y,view.z,0];gl.disable(gl.BLEND);
 gl.useProgram(PC.p);const u=PC.u;gl.uniform4f(u.V,...V);gl.uniform2f(u.S,VW,VH);gl.uniform2f(u.LT,...light);gl.uniform1f(u.yr,year+.01);gl.uniform1f(u.tm,now/1000);gl.uniform1i(u.B,0);gl.uniform1i(u.LV,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texB);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texL);gl.bindVertexArray(vaoC);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NI);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(PW.p);const w=PW.u;gl.uniform4f(w.V,...V);gl.uniform2f(w.S,VW,VH);gl.uniform1f(w.yr,year+.01);gl.uniform1f(w.tm,now/1000);
 const dimw=sel||route||selG;gl.uniform1f(w.hw,.26);gl.uniform1f(w.pulse,0);const al=(dimw?.10:Math.min(.55,.20+view.z*.04));gl.uniform4f(w.col,.97,.88,.70,al);gl.bindVertexArray(vaoW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nW);
 if(nUp+nDn){gl.bindVertexArray(vaoS);gl.uniform1f(w.hw,Math.max(.5,1.1/view.z));gl.uniform1f(w.pulse,1);if(nUp){gl.uniform4f(w.col,.36,.78,1,.95);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nUp)}if(nDn){gl.bindBuffer(gl.ARRAY_BUFFER,bufS);for(let i=0;i<2;i++)gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,32,nUp*32+i*16);gl.uniform4f(w.col,1,.76,.2,.95);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nDn);for(let i=0;i<2;i++)gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,32,i*16)}}gl.bindVertexArray(null)}
function T2(s,x,y,sz,fill,bold){x=Math.round(x);y=Math.round(y);L.font=sz+'px DZ,"Noto Sans SC",sans-serif';const o=sz/16;L.fillStyle='rgba(12,8,20,.82)';for(const[a,b]of[[-o,0],[o,0],[0,-o],[0,o],[o,o],[2*o,0],[-o,o],[2*o,o],[-o,-o],[o,-o]])L.fillText(s,x+a,y+b);L.fillStyle=fill;L.fillText(s,x,y);if(bold)L.fillText(s,x+o,y)}
const wrap=(s,w)=>{const o=[];let l='';for(const ch of s){if(L.measureText(l+ch).width>w&&!'，。、；：？！”）》'.includes(ch)){o.push(l);l=''}l+=ch}if(l)o.push(l);return o};
let hov=null;
function labels(){L.setTransform(dpr,0,0,dpr,0,0);L.clearRect(0,0,VW,VH);L.textBaseline='middle';L.textAlign='left';const z=view.z;
 if(!gl){C.forEach(c=>{if(c.y>year)return;const[x,y]=toS(c.x,c.yy);L.fillStyle=G[c.g].col;L.fillRect(x+1,y+1,c.w*z-2,c.h*z-2)})}
 const big=z/fitz;const box=(c,col,lw)=>{const[x,y]=toS(c.x,c.yy);L.strokeStyle=col;L.lineWidth=lw;L.strokeRect(x+1,y+1,c.w*z-2,c.h*z-2)};
 const showN=big<2.1;let named=0;const put=[];const free=(x,y,w,h)=>{for(const r of put)if(x<r[0]+r[2]&&r[0]<x+w&&y<r[1]+r[3]&&r[1]<y+h)return false;put.push([x,y,w,h]);return true};if(sel){const[x,y]=toS(sel.x+sel.w/2,sel.yy+sel.h/2);L.font='16px DZ';const w=L.measureText(sel.n).width;if(!(sel.w*z>230&&sel.h*z>120)){put.push([x-w/2-3,y-9,w+6,18]);sel.lab=[x-w/2,y]}else sel.lab=null}
 const cs=(sel||route?C.slice().sort((a,b)=>(b===sel)-(a===sel)||b.s-a.s):C).filter(c=>{if(c.y>year)return 0;const[x,y]=toS(c.x,c.yy);return x<VW&&y<VH&&x+c.w*z>0&&y+c.h*z>0});
 for(const c of cs){const[x,y]=toS(c.x,c.yy),w=c.w*z,h=c.h*z,on=lit(c);if(c.pend&&on){L.setLineDash([4,3]);box(c,'#ff7fa6',1.5);L.setLineDash([])}
  if(w>230&&h>120){let yy=Math.max(y,Math.min(66,y+h-120))+20;const pad=14+Math.max(0,Math.min(-x,w-260));T2(c.n,x+pad,yy,w>420?32:16,'#fff',1);yy+=w>420?30:20;L.font='13px HS,"Noto Sans SC",sans-serif';const vw=Math.min(w-pad-14,VW-x-pad-14);const rows=[c.id+'  '+yw(c.y)+(c.people?'  '+c.people:'')];const tw=vw;const ls=wrap(c.say,Math.min(tw,440)-12);const need_=rows.length*20+ls.length*20+10;if(h>need_+60&&w>260){const bh=need_;L.fillStyle='rgba(14,10,22,.86)';L.fillRect(x+pad,yy,Math.min(tw,440),bh);L.fillStyle='#e8c46a';L.fillText(rows[0].slice(0,60),x+pad+8,yy+14,Math.min(tw,440)-14);L.fillStyle='#f4f1f8';ls.forEach((s,i)=>L.fillText(s,x+pad+8,yy+36+i*20))}continue}
  if(showN&&!sel&&!route&&!(selG&&c.g===selG.i))continue;L.font='16px DZ';const n=c.n,tw=L.measureText(n).width;if(!on&&(sel||route||selG))continue;
  const force=(sel&&(c===sel||sel.dep.includes(c)||sel.kid.includes(c)))||(route&&route.set.has(c));
  if(c===sel&&c.lab){T2(n,c.lab[0],c.lab[1],16,'#fff',1);continue}if(tw+6<w&&h>18||(force)){if(force&&!free(x+w/2-tw/2-2,(c.live!=null&&h>52?y+h-12:y+h/2)-9,tw+4,18))continue;named++;T2(n,x+w/2-tw/2,c.live!=null&&h>52?y+h-12:y+h/2,16,on?'#fff':'#9d97ab',force)}
  else if(w>40&&h>38&&n.length<=8){const m=Math.ceil(n.length/2),a=n.slice(0,m),b=n.slice(m),ta=L.measureText(a).width;if(ta+4<w){T2(a,x+w/2-ta/2,y+h/2-9,16,'#fff');T2(b,x+w/2-L.measureText(b).width/2,y+h/2+9,16,'#fff')}}}
 if(showN&&!sel&&!route){G.forEach(g=>{if(selG&&g!==selG)return;const n=g.c.filter(c=>c.y<=year).length;if(!n)return;const[x,y]=toS(g.x,g.y);const w=g.w*z,h=g.h*z;let sz=(w>120&&h>60)?32:16;L.font=sz+'px DZ';let tw=L.measureText(g.n).width;if(tw>w-6){sz=16;L.font='16px DZ';tw=L.measureText(g.n).width}if(selG)return;if(tw>w-4&&g.n.length>4){const m=Math.ceil(g.n.length/2),a=g.n.slice(0,m),b=g.n.slice(m);T2(a,x+w/2-L.measureText(a).width/2,y+h/2-9,16,'#fff',1);T2(b,x+w/2-L.measureText(b).width/2,y+h/2+9,16,'#fff',1)}else T2(g.n,x+w/2-tw/2,y+h/2,sz,'#fff',sz===16)})}
 if(sel)box(sel,'#fff',3);if(route&&route.at!=null)box(route.c[route.at],'#fff',3);
 if(hov&&hov!==sel){box(hov,'rgba(255,255,255,.9)',1.5);const[x,y]=toS(hov.x+hov.w/2,hov.yy);L.font='16px DZ';const s=hov.n+' '+yw(hov.y);const tw=L.measureText(s).width;const X=Math.max(8,Math.min(VW-tw-14,x-tw/2)),Y=Math.max(16,y-16);L.fillStyle='#221e2c';L.fillRect(X-6,Y-13,tw+13,25);L.fillStyle='#fff';L.fillText(s,Math.round(X),Math.round(Y))}}
const yw=y=>y<0?'公元前 '+-y+' 年':y+' 年';
// ---- 指针
const pts=new Map();let moved=0,pin=0;
const rel=e=>{const r=lab.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const zoomAt=(X,Y,f)=>{const a=toD(X,Y);view.z*=f;clampV();const b=toD(X,Y);view.x+=a[0]-b[0];view.y+=a[1]-b[1];clampV();fly=null;$('hint').style.opacity=0;need()};
lab.addEventListener('wheel',e=>{e.preventDefault();zoomAt(...rel(e),Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)))},{passive:false});
lab.addEventListener('pointerdown',e=>{lab.setPointerCapture(e.pointerId);pts.set(e.pointerId,rel(e));moved=0;fly=null});
lab.addEventListener('pointermove',e=>{const p=rel(e);lightT=[p[0]/VW,p[1]/VH];if(!pts.has(e.pointerId)){const h=e.pointerType==='mouse'?pick(...p):null;if(h!==hov){hov=h;lab.classList.toggle('hit',!!h);need()}return}
 const o=pts.get(e.pointerId);if(pts.size===1){const dx=p[0]-o[0],dy=p[1]-o[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved>5){view.x-=dx/view.z;view.y-=dy/view.z;clampV();lab.classList.add('drag');hov=null;need()}}
 else if(pts.size===2){const q=[...pts.entries()].find(x=>x[0]!==e.pointerId)[1];const d0=Math.hypot(o[0]-q[0],o[1]-q[1]),d1=Math.hypot(p[0]-q[0],p[1]-q[1]);moved=99;view.x-=(p[0]-o[0])/2/view.z;view.y-=(p[1]-o[1])/2/view.z;zoomAt((p[0]+q[0])/2,(p[1]+q[1])/2,d1/d0)}pts.set(e.pointerId,p)});
const up=e=>{if(pts.has(e.pointerId)&&pts.size===1&&moved<=5&&e.type==='pointerup'){const c=pick(...rel(e));if(c)choose(c);else{clear();show('yr')}}pts.delete(e.pointerId);lab.classList.remove('drag')};
lab.addEventListener('pointerup',up);lab.addEventListener('pointercancel',up);lab.addEventListener('pointerleave',()=>{if(hov){hov=null;need()}});
lab.addEventListener('dblclick',e=>zoomAt(...rel(e),2));
lab.addEventListener('keydown',e=>{const s=60/view.z,k={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(k){view.x+=k[0];view.y+=k[1];clampV();need();e.preventDefault()}else if(e.key==='+'||e.key==='=')zoomAt(VW/2,VH/2,1.4);else if(e.key==='-')zoomAt(VW/2,VH/2,1/1.4);else if(e.key==='Escape'){clear();show('yr')}});
$('zi').onclick=()=>go(view.x,view.y,Math.min(40,view.z*1.8),300);$('zo').onclick=()=>go(view.x,view.y,Math.max(fitz*.8,view.z/1.8),300);$('zf').onclick=()=>home(500);
// ---- 选择
function clear(){sel=null;selG=null;route=null;runC=null;recolor();wires();need();hash()}
function choose(c,fl){route=null;selG=null;sel=c;c.up=reach(c,'dep',3);c.dn=reach(c,'kid',2);if(c.y>year)setY(c.y,1);recolor();wires();show('de');hash();
 if(fl){const z=Math.max(view.z,Math.min(9,Math.min(VW*.5/c.w,VH*.5/c.h)));go(c.x+c.w/2,c.yy+c.h/2,z)}need()}
function frameSet(cs){let a=1e9,b=1e9,c=-1e9,d=-1e9;cs.forEach(o=>{const y=o.yy??o.y;a=Math.min(a,o.x);b=Math.min(b,y);c=Math.max(c,o.x+o.w);d=Math.max(d,y+o.h)});go((a+c)/2,(b+d)/2,Math.min(12,(VW-60)/(c-a),(VH-120)/(d-b)))}
function nation(g){sel=null;route=null;selG=g;recolor();wires();frameSet([g]);show('na');hash()}
// ---- 右栏
const TABS=[['yr','此年'],['na','诸国'],['lu','路线'],['de','详情'],['ab','说明']];
$('tabs').innerHTML=TABS.map(([k,n])=>`<button role="tab" data-t="${k}">${n}</button>`).join('');$('tabs').onclick=e=>{const t=e.target.dataset.t;if(t){if(t==='yr'||t==='lu'){if(sel||selG||route)clear()}show(t)}};
const li=c=>`<button class="li" data-c="${c.k}"><i style="background:${G[c.g].col}"></i><b>${c.n}</b><small>${c.y<0?'前'+-c.y:c.y}</small></button>`;
const NOTE=window.NIAN||[];let runC=null;
function show(t){tab=t;runC=null;[...$('tabs').children].forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));const p=$('pane');let h='';
 if(t==='yr'){const n=NOTE.filter(e=>year>=e[0]).pop()||['','',''];const now=C.filter(T(year));const rec=now.slice(-12).reverse();const top=now.map(c=>[c,c.kid.filter(T(year)).length]).sort((a,b)=>b[1]-a[1]).slice(0,8);
  h=`<p class="meta">${n[1]}</p><h2>${n[2]}</h2><p>${n[3]}</p><h3>刚做出来的</h3>${rec.map(li).join('')}<h3>此时接出线最多的</h3>${top.map(([c,k])=>`<button class="li" data-c="${c.k}"><i style="background:${G[c.g].col}"></i><b>${c.n}</b><small>${k} 条</small></button>`).join('')}`}
 if(t==='na'){if(selG){const g=selG;h=`<h2>${g.n}</h2><p class="meta">${g.en}，${g.c.length} 座城</p><p>${g.say}。</p>${g.c.map(li).join('')}<h3>和谁连得最多</h3>${near(g)}<p><button class="btn" id="allg">看全部三十国</button></p>`}
  else h='<p>三十国，三十个分区。谁挨着谁没有人安排过：让连线总长最短，退火算法自己排出来的。</p>'+G.slice().sort((a,b)=>b.c.length-a.c.length).map(g=>`<button class="li" data-g="${g.i}"><i style="background:${g.col}"></i><b>${g.n}</b><small>${g.c.filter(T(year)).length}</small></button>`).join('')}
 if(t==='lu'){const R=window.LU;if(route){h=`<h2>${route.n}</h2><p>${route.say}</p>${route.c.map((c,i)=>`<button class="step${i===route.at?' on':''}" data-s="${i}"><b>${c.n}　${c.y<0?'前'+-c.y:c.y}</b><span>${route.t[i]}</span></button>`).join('')}<p class="row" style="margin-top:14px"><button class="btn main" id="nx">下一站</button><button class="btn" id="allr">别的路线</button></p>`}
  else h='<p>沿着连线走一遍，每条路十来分钟以内。</p>'+R.map((r,i)=>`<button class="li" data-r="${i}"><b>${r.n}</b><small>${r.s.length} 站</small></button>`).join('')}
 if(t==='de'){const c=sel;if(!c)h='<p>点一个单元，看它是谁做的、靠着谁、后来撑起了谁。</p>';else{const tr=c.turing.length?`<p class="meta">图灵奖：${c.turing.join('、')} 年</p>`:'';
  h=`<h2>${c.n}${c.pend?'<span class="pend">还没审完</span>':''}</h2><p class="meta">${c.id}　${yw(c.y)}　${c.people}<br>${PL[c.pl]}，${SRC[c.src][0]}，<a href="#" data-g="${c.g}">${G[c.g].n}</a></p>${tr}<p>${c.say}</p>${c.live!=null?`<canvas class="run" id="run" width="64" height="64" aria-label="${c.n}正在运行"></canvas><p class="note">${LIVE[c.k].t}</p>`:''}${LK[c.k]?`<p><a href="${LK[c.k][0]}">${LK[c.k][1]}</a></p>`:''}
  <p>往后数，<b>${c.down}</b> 项直接或间接用到它。</p>${c.dep.length?'<h3 style="color:#1e6f9e">靠着谁（蓝线）</h3>'+c.dep.map(li).join(''):''}${c.kid.length?'<h3 style="color:#8a5d00">撑起了谁（金线）</h3>'+c.kid.slice().sort((a,b)=>b.s-a.s).map(li).join(''):''}`}}
 if(t==='ab')h=window.SHUO;
 p.innerHTML=h;p.scrollTop=0;if(t==='de'&&sel&&sel.live!=null)runC=$('run').getContext('2d');legend()}
const LK={riscv:['ta.html','去“塔”：看一台真的 RISC-V 处理器在门级上跑'],sortbound:['nan.html','去“难”：排序到底能多快'],pnp:['nan.html','去“难”：什么叫算不完'],strassen:['nan.html','去“难”：指数是怎样一点点降下来的'],gpt2:['xueshi.html','去“学诗”：看一个小模型从零练起'],transformer:['xueshi.html','去“学诗”：打开盖子看它每一层'],typescript:['yuyan.html','去“语言”：看看大家都在写什么'],python:['yuyan.html','去“语言”：看看大家都在写什么'],'left-pad':['diji.html','去“地基”：抽掉一个包，塌多少'],npm:['diji.html','去“地基”：抽掉一个包，塌多少'],xz:['diji.html#p=liblzma5','去“地基”：抽掉它，会塌多少'],linux:['diji.html','去“地基”：一套 Linux 是怎样搭起来的']};
function near(g){const m={};E.forEach(e=>{if(e.a.g!==e.b.g){if(e.a.g===g.i)m[e.b.g]=(m[e.b.g]||0)+1;if(e.b.g===g.i)m[e.a.g]=(m[e.a.g]||0)+1}});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([i,n])=>`<button class="li" data-g="${i}"><i style="background:${G[i].col}"></i><b>${G[i].n}</b><small>${n} 条</small></button>`).join('')}
$('pane').onclick=e=>{const b=e.target.closest('[data-c],[data-g],[data-r],[data-s],button');if(!b)return;const d=b.dataset;if(d.c){choose(K[d.c],1)}else if(d.g!=null){e.preventDefault();nation(G[d.g])}else if(d.r!=null)walk(+d.r,0);else if(d.s!=null)step(+d.s);else if(b.id==='allg'){clear();show('na');home(500)}else if(b.id==='allr'){clear();show('lu');home(500)}else if(b.id==='nx')step((route.at+1)%route.c.length)};
function walk(i,s){const r=window.LU[i];sel=selG=null;const c=r.s.map(x=>K[x[0]]);if(c.some(x=>!x))console.error('路线缺站',r.n,r.s.filter(x=>!K[x[0]]));route={i,n:r.n,say:r.say,c,t:r.s.map(x=>x[1]),set:new Set(c),at:null};const m=Math.max(...c.map(x=>x.y));if(m>year)setY(2026,1);recolor();wires();if(s!=null&&s>0)step(s);else{frameSet(c);show('lu')}hash()}
function step(i){route.at=i;const c=route.c[i];go(c.x+c.w/2,c.yy+c.h/2,Math.max(2.4,fitz*2.4));const y=$('pane').scrollTop;show('lu');$('pane').scrollTop=y;const el=$('pane').querySelector('.step.on');el&&el.scrollIntoView({block:'nearest'});hash();need()}
function runBig(){const c=sel;if(c&&c.im&&runC)runC.putImageData(c.im,0,0)}
// ---- 颜色
const MODES=[['g','三十国'],['y','年代'],['s','来路'],['t','图灵奖'],['z','造图用到的']];$('mode').innerHTML=MODES.map(([k,n])=>`<button data-m="${k}" aria-pressed="${k===mode}">${n}</button>`).join('');
$('mode').onclick=e=>{const m=e.target.dataset.m;if(!m)return;setMode(m)};function setMode(m){mode=m;[...$('mode').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));recolor();legend();need();hash()}
function legend(){const it=mode==='y'?ERA.map(e=>[e[1],e[2]]):mode==='s'?Object.entries(SRC).map(([k,v])=>[v[1],v[0]+' '+C.filter(c=>c.src===k&&c.y<=year).length]):mode==='t'?[['#fabd33','拿过图灵奖的工作 '+C.filter(c=>c.turing.length).length+' 座']]:mode==='z'?[['#40d9cc','画这套图、把它送到你眼前，用到了 '+C.filter(c=>c.self).length+' 座城']]:sel?[['#5cc7ff','靠着谁'],['#ffc233','撑起了谁']]:[];$('legend').innerHTML=it.map(([c,n])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')}
// ---- 时间轴
const TX=[[-350,0],[1800,.09],[1900,.17],[1936,.27],[2026,1]];const y2t=y=>{for(let i=1;i<TX.length;i++)if(y<=TX[i][0]){const[a,b]=[TX[i-1],TX[i]];return b[1]-(b[0]-y)/(b[0]-a[0])*(b[1]-a[1])}return 1},t2y=t=>{for(let i=1;i<TX.length;i++)if(t<=TX[i][1]){const[a,b]=[TX[i-1],TX[i]];return Math.round(a[0]+(t-a[1])/(b[1]-a[1])*(b[0]-a[0]))}return 2026};
const tl=$('tl'),X=tl.getContext('2d');
function tlDraw(){const r=tl.getBoundingClientRect(),w=r.width,h=r.height;if(!w)return;tl.width=w*dpr;tl.height=h*dpr;X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,w,h);const pl=6,pw=w-14,base=h-20;const bin=new Map();C.forEach(c=>{const x=Math.round(y2t(c.y)*pw/6)*6;const b=bin.get(x)||[];b.push(c);bin.set(x,b)});const mx=Math.max(...[...bin.values()].map(b=>b.length)),u=(base-6)/mx;
 bin.forEach((b,x)=>b.sort((p,q)=>p.g-q.g).forEach((c,i)=>{const t=tint(c);X.fillStyle=c.y<=year?(t?'rgb('+t.map(v=>Math.round(v*235))+')':G[c.g].col):'#cfd3d2';X.fillRect(pl+x-2.5,base-(i+1)*u,5,Math.max(1,u-.6))}));
 X.strokeStyle='#8d8a96';X.beginPath();X.moveTo(pl,base+.5);X.lineTo(pl+pw,base+.5);X.stroke();X.font='12px HS,sans-serif';X.fillStyle='#646070';X.textAlign='center';(w<520?[1800,1936,1960,1980,2000,2020]:[-350,1800,1900,1936,1950,1960,1970,1980,1990,2000,2010,2020]).forEach(y=>{X.fillText(y<0?'前 350':y,Math.max(18,pl+y2t(y)*pw),h-5)});
 const x=pl+y2t(year)*pw;X.fillStyle='#1c1824';X.fillRect(x-1,0,2,base+4);X.beginPath();X.moveTo(x-6,0);X.lineTo(x+6,0);X.lineTo(x,8);X.fill()}
function setY(y,quiet){y=Math.max(-350,Math.min(2026,y));if(y===year&&!quiet)return;year=y;$('yr').textContent=y<0?'前'+-y:y;const n=C.filter(T(y)).length,e=E.filter(e=>e.a.y<=y&&e.b.y<=y).length;$('yn').textContent=n+' 座城，'+e+' 条线';tl.setAttribute('aria-valuenow',y);tlDraw();if(tab==='yr'||tab==='na'&&!selG)show(tab);else legend();need()}
let playing=0,pt=0;function tick(now){const dt=year<1800?18:year<1930?26:year<1950?130:170;if(now-pt>dt){pt=now;if(year>=2026){playing=0;$('play').textContent='▶';return}setY(year<1500?year+50:year<1800?year+15:year<1930?year+2:year+1)}}
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'❚❚':'▶';$('play').setAttribute('aria-label',playing?'暂停':'播放');if(playing){home(500);if(sel||route||selG){clear();show('yr')}if(year>=2026)setY(-350)}};
const tlp=e=>{const r=tl.getBoundingClientRect();playing=0;$('play').textContent='▶';setY(t2y(Math.max(0,Math.min(1,(e.clientX-r.left-6)/(r.width-14)))));};
tl.addEventListener('pointerdown',e=>{tl.setPointerCapture(e.pointerId);tlp(e)});tl.addEventListener('pointermove',e=>{if(e.buttons)tlp(e)});tl.addEventListener('pointerup',hash);tl.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1,PageDown:-10,PageUp:10}[e.key];if(d){setY(year+d);e.preventDefault()}});
// ---- 搜索
const q=$('q'),hits=$('hits');let hi=0;q.addEventListener('input',()=>{const s=q.value.trim().toLowerCase();if(!s){hits.hidden=true;return}const r=[];G.forEach(g=>{if(g.n.includes(s)||g.en.toLowerCase().includes(s))r.push([0,`<button data-g="${g.i}"><b>${g.n}</b><small>国</small></button>`])});C.forEach(c=>{const p=c.n.toLowerCase().includes(s)?1:c.people.toLowerCase().includes(s)?2:c.k.includes(s)?3:c.say.toLowerCase().includes(s)?4:0;if(p)r.push([p-c.s/100,`<button data-c="${c.k}"><span>${c.n}</span><small>${p===2?c.people.slice(0,12)+' ':''}${c.y<0?'前'+-c.y:c.y}</small></button>`])});r.sort((a,b)=>a[0]-b[0]);hi=0;hits.innerHTML=r.slice(0,14).map(x=>x[1]).join('')||'<p style="padding:6px 10px;margin:0">没有找到，换个词试试</p>';hits.hidden=false;hits.firstChild.classList&&hits.firstChild.classList.add('on')});
q.addEventListener('keydown',e=>{const b=[...hits.querySelectorAll('button')];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();b[hi]?.classList.remove('on');hi=(hi+(e.key==='ArrowDown'?1:b.length-1))%b.length;b[hi]?.classList.add('on')}else if(e.key==='Enter')b[hi]?.click();else if(e.key==='Escape'){hits.hidden=true;q.blur()}});
hits.onclick=e=>{const b=e.target.closest('button');if(!b)return;hits.hidden=true;q.value='';b.dataset.c?choose(K[b.dataset.c],1):nation(G[b.dataset.g])};document.addEventListener('pointerdown',e=>{if(!e.target.closest('.find'))hits.hidden=true});
// ---- 网址
let hq=0;function hash(){if(hq)return;const p=[];if(sel)p.push('c='+sel.k);if(selG)p.push('g='+selG.i);if(route)p.push('w='+route.i+(route.at!=null?'.'+route.at:''));if(year!==2026)p.push('y='+year);if(mode!=='g')p.push('m='+mode);history.replaceState(null,'','#'+p.join('&'))}
function read(){hq=1;const p=Object.fromEntries(location.hash.slice(1).split('&').map(s=>s.split('=')));if(p.m)setMode(p.m);setY(p.y?+p.y:2026,1);if(p.c&&K[p.c])choose(K[p.c],1);else if(p.g!=null&&G[p.g])nation(G[p.g]);else if(p.w!=null){const[a,b]=p.w.split('.');if(window.LU[a])walk(+a,b!=null?+b:null)}else show('yr');hq=0}
initGL();new ResizeObserver(size).observe(lab.parentNode);size();home(0);read();window.addEventListener('hashchange',read);if(document.fonts){document.fonts.load('16px DZ','图').then(need);document.fonts.load('13px HS','图').then(need);document.fonts.ready.then(()=>{need();tlDraw()})}requestAnimationFrame(frame);
window.__m={view,go,need,C,G,K,setY,choose,get v(){return view}};
})();
