/* Tissue(gl, WORLD): membranes, bundles, fibres and the real links of the one plate. Ink only, no library.
   membrane = the closed outline of a topic, made of fine filaments; sheath = strands in the channel between exam areas (1), apps (2) and at the outer edge (3);
   fibre = one for each question, running along the stroke and round the watches, ending at its own membrane; link = study material to question. */
/* The preparation runs in slices of a few milliseconds, so that the page never stands still: Tissue returns at once, draw does nothing until ready.
   Tissue(gl,WORLD) = {draw, ready, onready, finish() = do the rest now}. Tissue.SLICE = milliseconds in one piece. */
function Tissue(gl,W){
var me={ready:false,onready:null,info:null,draw:function(v,w){if(run)run(v,w);else if(warm.length)warm.shift()(v)},finish:function(){while(!me.ready)step(1e9)}},run=null,warm=[],it=build(),ch=new MessageChannel();
function step(ms){if(me.ready||gl.isContextLost())return me.ready=true;var t=performance.now(),r;do r=it.next();while(!r.done&&(r.value!=='wait'||ms>1e8)&&performance.now()-t<ms);
 if(r.done){run=r.value.draw;me.info=r.value.info;me.ready=true;if(me.onready)me.onready()}else if(ms<1e8)r.value==='wait'?setTimeout(step,8,Tissue.SLICE||6):ch.port2.postMessage(0)}
ch.port1.onmessage=function(){step(Tissue.SLICE||6)};ch.port2.postMessage(0);return me;
function*build(){
var N=W.P.length/2,P=W.P,TP=W.T,K=W.K,R=W.R||.0017,small=Math.min(innerWidth,screen.width||9999)<760,i,j,k,T2=Math.PI*2;
function rnd(s){return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}var rr=rnd(5);
/* ---- shaders ---- */
var VS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec4 V;uniform vec2 S;uniform sampler2D A,B;uniform int base,J,M;uniform float gain,time,on,cap,wo,wf;uniform int stp;uniform vec2 far;out vec4 col;out vec3 lx;out float sd0;
const vec3 ink=vec3(.094,.122,.106),pine=vec3(.204,.384,.282);
vec2 rel(vec2 d){float c=cos(V.w),s=sin(V.w);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);return d/V.z/vec2(S.x/S.y,1.);}
vec2 toClip(vec2 w){return rel(w-V.xy);}
uint hu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h1(int a,int b){return float(hu(uint(a)*1597334677u^uint(b)*3812015801u))/4294967295.;}
float ns(float x,int k){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(h1(int(i),k),h1(int(i)+1,k),f);}
vec4 g4(int i){return texelFetch(A,ivec2(i&2047,i>>11),0);}
/* a curve that has become very fine: only every stp-th is drawn, every second of these fades (wo), the rest carries their ink (wf) */
#define THIN(n) (n)*stp
#define KEEP(n) (((n)&1)==1?wo:1.)
void kill(){gl_Position=vec4(2.,2.,2.,1.);col=vec4(0.);lx=vec3(0.);sd0=0.;}
/* one piece of line: place, direction, full width in the world, ink */
void line(vec2 p,vec2 t,float w,float al,vec3 c,float along,float seed){float sd=float(gl_VertexID%2)*2.-1.,k=.5*S.y/V.z,W=min(w*k,cap),W1=max(W,1.);al*=W/W1;vec2 d=rel(t)*S;d/=max(length(d),1e-9);float wd=W1*.5+.56;vec2 q=toClip(p)+vec2(-d.y,d.x)*sd*wd*2./S;if(al<.004||any(greaterThan(abs(q),vec2(1.6)))){}gl_Position=vec4(q,0.,1.);col=vec4(c,min(al,1.));lx=vec3(sd*wd,W1*.5,along/max(w,1e-6));sd0=seed;}
`,FS=`#version 300 es
precision highp float;precision highp int;in vec4 col;in vec3 lx;in float sd0;out vec4 f;
uint hu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h1(int a,int b){return float(hu(uint(a)*1597334677u^uint(b)*3812015801u))/4294967295.;}
float n2(vec2 p){ivec2 i=ivec2(floor(p));vec2 u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h1(i.x,i.y),h1(i.x+1,i.y),u.x),mix(h1(i.x,i.y+1),h1(i.x+1,i.y+1),u.x),u.y);}
void main(){float e=1.-smoothstep(lx.y-.55,lx.y+.55,abs(lx.x)),a=col.a*e;if(a<.003)discard;float big=smoothstep(2.2,7.,lx.y*2.);
/* a wide line shows its hairs: darker at the edge, dry in the middle */
if(big>0.){float v=lx.x/lx.y;float b=n2(vec2(v*4.5+sd0*91.,lx.z*.16))*.6+n2(vec2(v*13.+sd0*37.,lx.z*.5))*.4;a*=mix(1.,smoothstep(.20,.58,b+.22*v*v)*.85+.15,big*.8);}
f=vec4(col.rgb*a,a);}`;
var CAT=`vec2 cat(vec2 a,vec2 b,vec2 c,vec2 d,float t){return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}vec2 dcat(vec2 a,vec2 b,vec2 c,vec2 d,float t){return .5*((c-a)+2.*(2.*a-5.*b+4.*c-d)*t+3.*(3.*b-a-3.*c+d)*t*t);}
#define SEG int id=base+gl_InstanceID/J,j=gl_InstanceID%J;vec4 a=g4(id*4),b=g4(id*4+1),s=g4(id*4+2),e=g4(id*4+3);float u=float(gl_VertexID/2)/float(M);vec2 p=cat(a.xy,a.zw,b.xy,b.zw,u),t=dcat(a.xy,a.zw,b.xy,b.zw,u);t=length(t)>1e-9?normalize(t):vec2(1.,0.);vec2 n=vec2(-t.y,t.x);float x=mix(s.x,s.y,u);int sd=int(e.y);
`;
function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x}
var WG='uniform highp vec4 uW;highp float wSince(highp float d){highp float x=uW.x-d;return x-floor(x/uW.y)*uW.y;}highp float wLit(highp float d){highp float s=wSince(d);return min(1.,s/.09)*exp(-max(0.,s-.09)/.42);}\n';
/* compiled by the browser beside the page's own work; asked for the result only at the end */
var PR=[],KH=gl.getExtension('KHR_parallel_shader_compile');function prog(v){return prog0(VS+WG+v,FS)}
function prog0(v,f){var p=gl.createProgram(),a=sh(35633,v),b=sh(35632,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);PR.push([p,a,b]);var u={};return{p:p,u:function(n){return n in u?u[n]:u[n]=gl.getUniformLocation(p,n)}}}
/* membrane: J filaments in a band just inside the border. Periodic along the loop so that the outline closes. */
var pM=prog(CAT+`float lp(float x,float L,float f,int k){float n=max(1.,floor(L*f+.5)),y=x/L*n,i=floor(y),r=y-i;r=r*r*(3.-2.*r);int m=int(n);return mix(h1(int(mod(i,n)),k),h1(int(mod(i+1.,n)),k),r);}
void main(){SEG float g=mix(s.z,s.w,u),L=e.z,c=float(j)-float(J-1)*.5,band=.00034*(.35+1.3*lp(x,L,90.,sd))*(1.+900.*(g-.00022)*.45);
float o=J>1?c/float(J-1)*band*(.5+lp(x,L,210.,sd*7+3)):0.;o+=band*.55*(lp(x,L,150.,sd*31+j)-.5)*min(1.,float(J-1));float lt=on>.5?wLit(texelFetch(B,ivec2(int(e.w),0),0).x):0.;o*=1.+.5*lt;float w=band/float(J)*(.45+1.5*lp(x,L,260.,sd*13+j*5))*(1.+.7*lt),al=(.50+.45*lp(x,L,120.,sd*17+j))*(j==J/2?1.:.85);
line(p+n*(g+o),t,w*wf,al*gain,ink,x,h1(sd,j));}`);yield;
/* shading: short strokes from the membrane into the cell, on the side away from the light, so that a cell is a body */
var pH=prog(CAT+`void main(){int id=base+gl_InstanceID/J,j=gl_InstanceID%J;vec4 a=g4(id*4),b=g4(id*4+1),s=g4(id*4+2),e=g4(id*4+3);int sd=id*41+j;float u=(float(j)+h1(sd,1))/float(J),v=float(gl_VertexID/2)/float(M);vec2 p=cat(a.xy,a.zw,b.xy,b.zw,u),t=normalize(dcat(a.xy,a.zw,b.xy,b.zw,u)+1e-9),n=vec2(-t.y,t.x);
float li=dot(n,normalize(vec2(-.62,.78))),k=smoothstep(-.25,.95,li);if(k<.02){kill();return;}float L=(.0016+.0062*k*k)*(.35+.9*h1(sd,2));vec2 st=normalize(vec2(-p.y,p.x));st*=sign(dot(st,n)+1e-6);vec2 d=normalize(n+st*.75+t*.25),c=n*L*.5,q=p+n*(mix(s.z,s.w,u)+.00012)+2.*v*(1.-v)*c+v*v*(d*L),tt=2.*(1.-2.*v)*c+2.*v*d*L;
line(q,tt,.00011*wf*(1.15-v)*(.6+.8*h1(sd,3)),gain*k*(.62*(1.-v*v)),ink,v*L,h1(sd,4));}`);yield;
/* sheath: strands that cross, part and join again in the channel between two bundles */
var pS=prog(CAT+`void main(){SEG int lv=int(e.x+.5);if(gl_InstanceID%J>=(lv==1?J*3/5:J)){kill();return;}float q=mix(s.z,s.w,u),wide=lv==1?.00075:lv==2?.00165:.0011,r=h1(sd*3+j,9),en=min(1.,min(x,e.z-x)/.004);
float o=(ns(x*55.+r*9.,sd*11+j)-.5)*2.*wide+(ns(x*190.,sd*5+j)-.5)*wide*.5;o*=mix(.35,1.,smoothstep(0.,1.,en));if(lv==3)o=abs(o)*(-1.)*1.+.0004+(j<J/4?-.0002:0.);bool heavy=h1(sd*3+j,2)<.2;float w=(heavy?.00034:.00013)*(.3+1.4*ns(x*130.+r,sd*7+j)),dry=ns(x*85.,sd*23+j)*.65+ns(x*420.,sd*29+j)*.35,al=(heavy?.88:.66)*mix(1.,smoothstep(.22,.52,dry),.8);
line(p+n*o*(lv==3?far.y:1.),t+n*(ns((x+.0004)*55.+r*9.,sd*11+j)-ns(x*55.+r*9.,sd*11+j))*2.*wide/.0004,w*wf,al*gain*(lv==1?.85:1.),ink,x,r);}`);yield;
/* fibre */
var pF=prog(CAT+`vec2 g2(int i){return texelFetch(A,ivec2(i&2047,i>>11),0).xy;}void main(){int nn=base+gl_InstanceID/J,id=THIN(nn),hj=gl_InstanceID%J;float y=float(gl_VertexID/2)*15./float(M);int k=min(int(y),14),o=id*16;float u=y-float(k);vec2 a=g2(o+max(k-1,0)),b=g2(o+k),c=g2(o+k+1),d=g2(o+min(k+2,15));vec2 p=cat(a,b,c,d,u),t=dcat(a,b,c,d,u);if(length(t)<1e-7)t=d-a;if(length(t)<1e-8)t=vec2(1.,0.);
float r=h1(id,1),q=y/15.,w=.00013*far.y*(.35+1.3*ns(q*4.,id*3+1))*(r<.10?2.6:1.),dry=ns(q*6.+r*5.,id*7);float al=(r<.10?.62:.42)*smoothstep(0.,.10,q)*smoothstep(1.,.90,q)*mix(1.,smoothstep(.2,.6,dry),.75);if(length(c-b)<1e-7)al=0.;if(J>1){vec2 tn=normalize(t+1e-9);float e4=sin(3.14159*q);p+=vec2(-tn.y,tn.x)*((float(hj)/float(J-1)-.5)*.00022+(ns(q*7.+r*5.,id*5+hj)-.5)*.00030)*e4;al*=.55+.45*h1(id,hj+9);}
al*=mix(1.,texelFetch(B,ivec2(id&2047,id>>11),0).x,.8);line(p,t,w*wf,al*gain*KEEP(nn),ink,q*.024,r);}`);yield;
/* a strand: gain, green. The impulse is green wet ink that runs along it when the wave passes; one strand in six carries it far from the focus, all of them near it. */
var ST=`uniform float thin,own;float lit(vec2 d,float v,float r){if(on<.5)return 0.;float m=min(d.x,d.y);return wLit(mix(d.x,d.y,v))*(own>.5||r<.16?1.:0.);}
float dryness(float x,int k){return mix(1.,smoothstep(.15,.5,ns(x,k)),.55);}
`;
var pL=prog(ST+`void main(){int nn=base+gl_InstanceID/J,id=THIN(nn),j=gl_InstanceID%J;vec4 a=g4(id*3),b=g4(id*3+1),e=g4(id*3+2);float v=float(gl_VertexID/2)/float(M),z=1.-v;vec2 p=z*z*z*a.xy+3.*z*z*v*a.zw+3.*z*v*v*b.xy+v*v*v*b.zw,t=3.*(z*z*(a.zw-a.xy)+2.*z*v*(b.xy-a.zw)+v*v*(b.zw-b.xy));t=normalize(t+1e-9);vec2 n=vec2(-t.y,t.x);float L=e.w,env=sin(3.14159*v),env2=smoothstep(0.,.12,v)*smoothstep(1.,.75,v),r=e.x,c=J>1?float(j)/float(J-1)*2.-1.:0.;int sd=id*5+j;
p+=n*((ns(v*L*130.+r*7.,id)-.5)*.0014*env+c*(.00020*z+.00005)*env2+(J>1?(ns(v*L*300.+r,sd)-.5)*.0005*env:0.));
float q=length(p-b.zw),q0=length(p-a.xy),w=(.00020*z*z+.00006)*(.6+.8*ns(v*7.,sd*3))*thin,al=(.34+.40*r)*dryness(v*L*160.+r*3.,sd*9)*smoothstep(e.z*1.02,e.z*1.5,q)*smoothstep(e.y*1.02,e.y*1.3,q0);
float gr=lit(texelFetch(B,ivec2(id&2047,id>>11),0).xy,v,r);line(p,t,w*wf*(1.+.6*gr),al*gain*KEEP(nn)*(1.+gr),mix(ink,pine,min(1.,gr*1.5)),v*L,r);}`);yield;
var pV=prog(CAT+ST+`vec2 g2(int i){return texelFetch(A,ivec2(i&2047,i>>11),0).xy;}void main(){int nn=base+gl_InstanceID/J,id=THIN(nn),j=gl_InstanceID%J,o=id*40;float v=float(gl_VertexID/2)/float(M),y=v*39.;int k=min(int(y),38);float u=y-float(k);vec2 a=g2(o+max(k-1,0)),b=g2(o+k),c=g2(o+k+1),d=g2(o+min(k+2,39)),p=cat(a,b,c,d,u),t=normalize(dcat(a,b,c,d,u)+1e-9),n=vec2(-t.y,t.x);vec4 e=texelFetch(B,ivec2(id&2047,id>>11),0);float L=e.z,r=h1(id,3),env=smoothstep(0.,.12,v)*smoothstep(1.,.88,v),q=J>1?float(j)/float(J-1)*2.-1.:0.;int sd=id*7+j;
p+=n*(env*((r-.5)*.0011+(ns(v*L*70.+r*9.,id)-.5)*.0011)+q*.00016*env+(J>1?(ns(v*L*300.,sd)-.5)*.0004*env:0.));
p+=n*env*(r-.5)*.0004;float dryb=mix(.04,1.,smoothstep(.40,.62,ns(r*19.+2.6*ns(p.x*70.+p.y*53.,7),5)));dryb=mix(1.,dryb,env*far.x*(1.-.55*far.y*far.y));float w=(.00012+.00007*h1(id,5))*(.5+ns(v*9.,sd*3))*thin,al=(.38+.34*h1(id,8))*dryb*dryness(v*L*150.,sd*9)*smoothstep(e.w*1.02,e.w*1.5,length(p-g2(o+39)))*smoothstep(.0014,.0016,length(p-g2(o)));
float gr=lit(e.xy,v,r);line(p,t,w*wf*(1.+.6*gr),al*gain*KEEP(nn)*(1.+gr),mix(ink,pine,min(1.,gr*1.5)),v*L,r);}`);yield;
var pC=prog0(`#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`,`#version 300 es
precision highp float;uniform sampler2D A;out vec4 f;void main(){f=texelFetch(A,ivec2(gl_FragCoord.xy),0);}`);yield;
var vao=gl.createVertexArray(),AA=(gl.getContextAttributes()||{}).antialias,fb=null,ft=null,fw=0,fh=0;
function layer(w,h){if(!AA)return;if(!fb||fw!=w||fh!=h){if(ft)gl.deleteTexture(ft);fb=fb||gl.createFramebuffer();ft=gl.createTexture();gl.bindTexture(3553,ft);gl.texStorage2D(3553,1,gl.RGBA8,fw=w,fh=h);gl.texParameteri(3553,10240,9728);gl.texParameteri(3553,10241,9728);gl.bindFramebuffer(36160,fb);gl.framebufferTexture2D(36160,36064,3553,ft,0)}else gl.bindFramebuffer(36160,fb);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(16384)}
function lay(){if(!AA)return;gl.bindFramebuffer(36160,null);gl.useProgram(pC.p);gl.activeTexture(33984);gl.bindTexture(3553,ft);gl.uniform1i(pC.u('A'),0);gl.drawArrays(4,0,3)}
/* ---- nearest point: a grid over the plate ---- */
var GS=.0042,GN=Math.ceil(2.8/GS),head=new Int32Array(GN*GN+1),cell=new Int32Array(N),list=new Int32Array(N);
function gx(v){return Math.max(0,Math.min(GN-1,(v+1.4)/GS|0))}
for(i=0;i<N;i++){cell[i]=gx(P[2*i])+GN*gx(P[2*i+1]);head[cell[i]+1]++}yield;for(i=0;i<GN*GN;i++)head[i+1]+=head[i];var fill=head.slice();for(i=0;i<N;i++)list[fill[cell[i]]++]=i;yield;
var ND=0;function near(x,y){var a=gx(x),b=gx(y),best=-1,bd=1e9;for(var v=Math.max(0,b-1);v<=Math.min(GN-1,b+1);v++)for(var u=Math.max(0,a-1);u<=Math.min(GN-1,a+1);u++)for(var c=u+GN*v,e=head[c];e<head[c+1];e++){var q=list[e],dx=P[2*q]-x,dy=P[2*q+1]-y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=q}}ND=Math.sqrt(bd);return best}
/* ---- textures, sent in strips; pad = an array that fills whole rows ---- */
function pad(n,comp){return new Float32Array(Math.max(1,Math.ceil(n/2048))*2048*comp)}
function*tex(data,comp,n){var w=2048,h=Math.max(1,Math.ceil(n/w)),t=gl.createTexture(),st=Math.max(1,64/comp|0);gl.bindTexture(3553,t);gl.texStorage2D(3553,1,comp==4?gl.RGBA32F:comp==2?gl.RG32F:gl.R32F,w,h);[10240,10241].forEach(function(p){gl.texParameteri(3553,p,9728)});[10242,10243].forEach(function(p){gl.texParameteri(3553,p,33071)});
 for(var y=0;y<h;y+=st){var m=Math.min(st,h-y);gl.bindTexture(3553,t);gl.texSubImage2D(3553,0,0,y,w,m,comp==4?gl.RGBA:comp==2?gl.RG:gl.RED,5126,data,y*w*comp);yield}return{t:t,w:w,h:h,c:comp}}
/* ---- membranes: follow the borders round every cell, so that each cell has an outline of its own ---- */
var wl=W.walls,nw=wl.length/5,vid=new Map(),vx=[],vy=[],E0=new Int32Array(nw),E1=new Int32Array(nw),LV=new Uint8Array(nw);
function vert(x,y){var s=Math.round(x*2e6)*8e6+Math.round(y*2e6),q=vid.get(s);if(q==null){q=vx.length;vid.set(s,q);vx.push(x);vy.push(y)}return q}
for(i=0;i<nw;i++){E0[i]=vert(wl[5*i],wl[5*i+1]);E1[i]=vert(wl[5*i+2],wl[5*i+3]);LV[i]=wl[5*i+4];if(!(i&255))yield}vid=null;
var out=[];for(i=0;i<vx.length;i++){out.push([]);if(!(i&1023))yield}for(i=0;i<nw;i++){if(E0[i]!=E1[i]){out[E0[i]].push(2*i);out[E1[i]].push(2*i+1)}if(!(i&1023))yield}
function to(e){return e&1?E0[e>>1]:E1[e>>1]}function from(e){return e&1?E1[e>>1]:E0[e>>1]}function ang(e){var a=from(e),b=to(e);return Math.atan2(vy[b]-vy[a],vx[b]-vx[a])}
/* only where three or more borders meet does their order matter */
for(i=0;i<out.length;i++){if(out[i].length>2)out[i].sort(function(a,b){return ang(a)-ang(b)});if(!(i&1023))yield}
var used=new Uint8Array(nw*2),GAP=[.00022,.00062,.00125,.00095],apr=W.apps.map(function(){return[]}),nm=0;
function smooth(a,n,closed,b){var m=a.length/2;for(var it=0;it<n;it++){var o=a.slice();for(var q=0;q<m;q++){if(!closed&&(q==0||q==m-1))continue;var p=(q+m-1)%m,r=(q+1)%m;a[2*q]=(1-b)*o[2*q]+b*.5*(o[2*p]+o[2*r]);a[2*q+1]=(1-b)*o[2*q+1]+b*.5*(o[2*p+1]+o[2*r+1])}}return a}
function resample(a,lv,closed,ds){var m=a.length/2,S=[0],q,L=0,o=[],l=[];for(q=0;q<(closed?m:m-1);q++){var r=(q+1)%m;L+=Math.hypot(a[2*r]-a[2*q],a[2*r+1]-a[2*q+1]);S.push(L)}var n=ds<0?-ds:Math.max(closed?6:2,Math.round(L/ds)),c=0;for(q=0;q<(closed?n:n+1);q++){var s=L*q/n;while(c<S.length-2&&S[c+1]<s)c++;var f=S[c+1]>S[c]?(s-S[c])/(S[c+1]-S[c]):0,r2=(c+1)%m;o.push(a[2*c]+(a[2*r2]-a[2*c])*f,a[2*c+1]+(a[2*r2+1]-a[2*c+1])*f);l.push(lv?lv[c%lv.length]:0)}return{p:o,l:l,L:L}}
var loops=0,ways=W.apps.map(function(){return{id:new Map(),x:[],y:[],e:[]}}),ring=W.topics.map(function(){return[]});
for(i=0;i<nw*2;i++){if(!used[i]&&E0[i>>1]!=E1[i>>1]){trace(i);yield}else if(!(i&4095))yield}
function trace(i){var k,e=i,a=[],lv=[],ar=0,gd=0,vs=[];do{used[e]=1;var f0=from(e),t0=to(e);vs.push(f0);a.push(vx[f0],vy[f0]);lv.push(GAP[LV[e>>1]]);ar+=vx[f0]*vy[t0]-vx[t0]*vy[f0];var o=out[t0],x=o.indexOf(e^1);e=o[(x+o.length-1)%o.length]}while(!used[e]&&gd++<20000);
 if(ar<=1e-6||a.length<12)return;ar/=2;if(ar>.05)return;
 smooth(a,4,true,.7);var g=resample(a,lv,true,.0019),m=g.p.length/2;
 var gl_=g.l;for(k=0;k<5;k++)gl_=gl_.map(function(v,q){return(gl_[(q+m-1)%m]+2*v+gl_[(q+1)%m])/4});
 smooth(g.p,3,true,.6);var vt={},tn=-1;/* whose outline is it: ask the points just inside it */
 for(k=0;k<m;k++){var qa=(k+m-1)%m,qb=(k+1)%m,ux=g.p[2*qb]-g.p[2*qa],uy=g.p[2*qb+1]-g.p[2*qa+1],ul=Math.hypot(ux,uy)+1e-9,pt=near(g.p[2*k]-uy/ul*.0018,g.p[2*k+1]+ux/ul*.0018);if(pt>=0&&ND<.004){var z0=TP[pt];vt[z0]=(vt[z0]||0)+1;if(tn<0||vt[z0]>vt[tn])tn=z0}}
 if(tn<0||vt[tn]<m*.3)return;var ap=W.topics[tn].app,sd=loops++;way(ways[ap],vs,ring[tn]);apr[ap].push({t:tn,s:sd,p:g.p,g:gl_,m:m});nm+=m}
/* the channels between the cells as a net of ways: junctions, and the borders between them */
function way(w,vs,rg){var m=vs.length,js=[],q;for(q=0;q<m;q++)if(out[vs[q]].length>2)js.push(q);function id(v){var n=w.id.get(v);if(n==null){n=w.x.length;w.id.set(v,n);w.x.push(vx[v]);w.y.push(vy[v])}return n}
 js.forEach(function(q,c){var z=js[(c+1)%js.length],n=(z-q+m)%m,A=id(vs[q]),B=id(vs[z]),p=[],L=0;if(!n)return;for(var g=0;g<=n;g++){var v=vs[(q+g)%m];p.push(vx[v],vy[v]);if(g)L+=Math.hypot(p[2*g]-p[2*g-2],p[2*g+1]-p[2*g-1])}rg.push(A);w.e.push([A,B,L,p])})}
function net(w){var n=w.x.length;w.n=n;w.D=new Float32Array(n*n).fill(1e9);w.N=new Int32Array(n*n).fill(-1);w.G=new Map();w.e.forEach(function(e){[[e[0],e[1],1],[e[1],e[0],-1]].forEach(function(z){var k=z[0]*n+z[1];if(e[2]<w.D[k]){w.D[k]=e[2];w.N[k]=z[1];w.G.set(k,[e[3],z[2]])}})})}
function via(w,k){var n=w.n,D=w.D,H=w.N;for(var a=0;a<n;a++){var d=D[a*n+k];if(d>1e8)continue;for(var b=0;b<n;b++){var v=d+D[k*n+b];if(v<D[a*n+b]){D[a*n+b]=v;H[a*n+b]=H[a*n+k]}}}}
for(j=0;j<ways.length;j++){net(ways[j]);yield;for(k=0;k<ways[j].n;k++){via(ways[j],k);if(!(k&7))yield}for(k=0;k<ways[j].n;k++)ways[j].D[k*ways[j].n+k]=0}
var NTP=W.topics.length,AP=[],TB=new Float32Array(NTP*4),TM=[],MR=[];for(j=0;j<W.apps.length;j++){AP.push({});apr[j].sort(function(a,b){return a.t-b.t});yield}
for(i=0;i<NTP;i++){var z=W.topics[i],b0=9,b1=9,b2=-9,b3=-9;for(k=z.p0;k<z.p1;k++){b0=Math.min(b0,P[2*k]);b2=Math.max(b2,P[2*k]);b1=Math.min(b1,P[2*k+1]);b3=Math.max(b3,P[2*k+1])}TB[4*i]=(b0+b2)/2;TB[4*i+1]=(b1+b3)/2;TB[4*i+2]=(b2-b0)/2+.006;TB[4*i+3]=(b3-b1)/2+.006;if(!(i&63))yield}
/* one outline as pieces of c steps each */
function put(F,o,l,c){var m=l.m,n=lod(m,c),p=l.p,g=l.g;for(var k=0;k<n;k++){var a=(k+n-1)%n*c,b=k*c,d=(k+1)%n*c,e=(k+2)%n*c,z=16*(o+k);F[z]=p[2*a];F[z+1]=p[2*a+1];F[z+2]=p[2*b];F[z+3]=p[2*b+1];F[z+4]=p[2*d];F[z+5]=p[2*d+1];F[z+6]=p[2*e];F[z+7]=p[2*e+1];F[z+8]=b*.0019;F[z+9]=(k+1<n?d:m)*.0019;F[z+10]=g[b];F[z+11]=g[d];F[z+13]=l.s;F[z+14]=m*.0019;F[z+15]=l.t}return n}
function lod(m,c){return Math.max(3,Math.round(m/c))}
for(var c=1;c<5;c*=2){var tot=0,R=new Int32Array(NTP+1),o=0;for(j=0;j<apr.length;j++)for(k=0;k<apr[j].length;k++){var n=lod(apr[j][k].m,c);tot+=n;R[apr[j][k].t+1]+=n}for(i=0;i<NTP;i++)R[i+1]+=R[i];var mem=pad(tot*4,4);for(j=0;j<apr.length;j++){for(k=0;k<apr[j].length;k++)o+=put(mem,o,apr[j][k],c);yield}MR.push(R);TM.push(yield*tex(mem,4,tot*4))}apr=mem=null;
/* ---- sheaths: continuous lines through all borders of an exam area, an app, the edge ---- */
var deg=new Uint8Array(vx.length),sg=[[],[],[]],st=[[],[],[]];for(i=0;i<nw;i++)if(LV[i]){deg[E0[i]]++;deg[E1[i]]++}yield;
var u2=new Uint8Array(nw),chains=0;function walk(e){var c=[from(e)],l=[];for(;;){u2[e>>1]=1;c.push(to(e));l.push(LV[e>>1]);if(deg[to(e)]!=2)break;var n=out[to(e)].find(function(x){return LV[x>>1]&&!u2[x>>1]});if(n==null)break;e=n}return[c,l]}
function chain(e){var c=walk(e),a=[];c[0].forEach(function(v){a.push(vx[v],vy[v])});smooth(a,5,false,.7);var g=resample(a,c[1],false,.0022),m=g.p.length/2,s=chains++,p=smooth(g.p,3,false,.6);if(g.L<.003)return;for(var c=0;c<3;c++){var w=1<<c,n=Math.max(1,Math.round((m-1)/w)),at=function(k){return k<=0?0:k>=n?m-1:k*w};for(var k=0;k<n;k++){var A=at(k-1),q=at(k),B=at(k+1),D=at(k+2);st[c].push(th(p[2*q],p[2*q+1]));sg[c].push(Float32Array.of(p[2*A],p[2*A+1],p[2*q],p[2*q+1],p[2*B],p[2*B+1],p[2*D],p[2*D+1],q*.0022,B*.0022,q/(m-1),B/(m-1),g.l[q]||1,s+5000,g.L,0))}}}
function th(x,y){return(3.2-Math.atan2(y,x)+T2*2)%T2}
for(i=0;i<nw;i++){if(LV[i]&&!u2[i]&&(deg[E0[i]]!=2||deg[E1[i]]!=2)){chain(deg[E0[i]]!=2?2*i:2*i+1);yield}else if(!(i&4095))yield}for(i=0;i<nw;i++)if(LV[i]&&!u2[i]){chain(2*i);yield}
/* in order round the circle: buckets first, then each bucket by itself */
var TS=[],STH=[],ns_=sg[0].length;for(var c=0;c<3;c++){var nn=sg[c].length,bk=[],sth=new Float32Array(nn),sf=pad(nn*4,4),so=0,tt=st[c];for(i=0;i<256;i++)bk.push([]);for(i=0;i<nn;i++)bk[Math.min(255,tt[i]/T2*256|0)].push(i);yield;
for(j=0;j<256;j++){bk[j].sort(function(a,b){return tt[a]-tt[b]});for(k=0;k<bk[j].length;k++){sth[so]=tt[bk[j][k]];sf.set(sg[c][bk[j][k]],16*so++)}if(!(j&7))yield}
STH.push(sth);TS.push(yield*tex(sf,4,nn*4))}sg=st=bk=sf=out=null;
/* ---- fibres: one for each question ---- */
var FV=16,NF=0,nf=0,H2=FV/2;for(i=0;i<N;i++)if(K[i]<10)NF++;var fa=new Uint16Array(NF),fib=pad(NF*FV,2),TC=W.topics.map(function(t){return Math.hypot(t.c[0],t.c[1])});yield;
function byTopic(a,b){return TP[a]-TP[b]}function shuffle(L){for(var k=L.length-1;k>0;k--){var r=rr()*(k+1)|0,y=L[k];L[k]=L[r];L[r]=y}}
function fibre(i){var t=TP[i],c=W.topics[t].c,c0=c[0],c1=c[1],slack=1.03+.16*rr(),own=W.r[i]*slack,sd=rr()<.5?-1:1,L=.0016*(1+.5*rr()),bx=P[2*i],by=P[2*i+1],l=Math.hypot(bx,by),x=bx+bx/l*own*sd,y=by+by/l*own*sd,o=nf*FV*2,cl=TC[t],s,q;
 for(var dir=-1;dir<2;dir+=2){var X=x,Y=y,dead=false;for(s=0;s<H2;s++){q=dir>0?H2+s:H2-1-s;if((s||dir>0)&&!dead){l=Math.hypot(X,Y);var tx=-Y/l*dir,ty=X/l*dir,lat=(l-cl),al=((X-c0)*tx+(Y-c1)*ty),cv=al>0?-lat*al*520:0,bend=Math.max(-.6,Math.min(.6,cv*18));/* lines close towards the two ends of the cell */
   var nx=X+(tx+X/l*bend)*L,ny=Y+(ty+Y/l*bend)*L,p=near(nx,ny);if(p<0||TP[p]!=t){dead=true}else{var ow=W.r[p]*slack;if(ND<ow){var f=ow/Math.max(ND,1e-6);nx=P[2*p]+(nx-P[2*p])*f;ny=P[2*p+1]+(ny-P[2*p+1])*f}X=nx;Y=ny}}
  fib[o+2*q]=X;fib[o+2*q+1]=Y}}fa[nf]=W.topics[t].area;
 for(var it=0;it<2;it++)for(q=1;q<FV-1;q++){fib[o+2*q]=.5*fib[o+2*q]+.25*(fib[o+2*q-2]+fib[o+2*q+2]);fib[o+2*q+1]=.5*fib[o+2*q+1]+.25*(fib[o+2*q-1]+fib[o+2*q+3])}nf++}
var FR=new Int32Array(NTP+1);for(j=0;j<W.apps.length;j++){var ord=[];for(i=W.apps[j].p0;i<W.apps[j].p1;i++)if(K[i]<10)ord.push(i);shuffle(ord);ord.sort(byTopic);yield;for(k=0;k<ord.length;k++){fibre(ord[k]);FR[TP[ord[k]]+1]=nf;if(!(k&63))yield}}for(i=0;i<NTP;i++)FR[i+1]=Math.max(FR[i+1],FR[i]);
var TFb=yield*tex(fib,2,nf*FV);fib=null;var tone=pad(nf,1),TN=[.60,1.30,.85,1.5,.72,1.1];W.apps.forEach(function(z){z.areas.slice().sort(function(a,b){return Math.hypot(W.areas[b].c[0],W.areas[b].c[1])-Math.hypot(W.areas[a].c[0],W.areas[a].c[1])}).forEach(function(a,x){W.areas[a].tone=TN[x%6]})});yield;for(i=0;i<nf;i++)tone[i]=W.areas[fa[i]].tone||1;var TO=yield*tex(tone,1,nf);
var TT=yield*tex(new Float32Array(2048),1,2048);
/* ---- links: inside a topic a strand of its own; to another topic it leaves the cell and runs in the channels between the cells, together with all others that go that way ---- */
var LK=W.links,nl=LK.length/2,by=W.apps.map(function(){return[]}),bx=W.apps.map(function(){return[]}),grp=new Map(),VV=40,nk=0,nv=0,n1=0,n2=0;
for(i=0;i<nl;i++){var m=LK[2*i],q=LK[2*i+1],ky=m*1000+TP[q],G=grp.get(ky);if(!G)grp.set(ky,G={x:0,y:0,n:0,h:rr()});G.x+=P[2*q];G.y+=P[2*q+1];G.n++;if(TP[m]==TP[q]){by[W.topics[TP[m]].app].push([m,q,G]);n1++}else{bx[W.topics[TP[m]].app].push([m,q,G]);n2++}if(!(i&255))yield}grp=null;
var lk=pad(n1*3,4),lp=new Int32Array(n1*2),ve=pad(n2*VV,2),vp=new Int32Array(n2*2),vl=new Float32Array(n2*2),BOW=[1,.55,-.6,.2,0],AT=[.2,.4,.6,.8];
function strand(e){var m=e[0],q=e[1],G=e[2],x0=P[2*m],y0=P[2*m+1],x3=P[2*q],y3=P[2*q+1],gx_=G.x/G.n,gy_=G.y/G.n,dx=gx_-x0,dy=gy_-y0,b=(G.h<.5?-1:1)*(.24+.5*G.h),z=rr(),f=(z-.5)*.35,cx=.55,o=nk*12;
 var x1,y1,x2,y2;/* the bow stays inside its own cell */
 BOW.some(function(c){var B=(b+f)*c;x1=x0+dx*.5-dy*B;y1=y0+dy*.5+dx*B;x2=x3+(gx_-x3)*cx-dy*b*c*.6;y2=y3+(gy_-y3)*cx+dx*b*c*.6;return AT.every(function(v){var z=1-v,p=near(z*z*z*x0+3*z*z*v*x1+3*z*v*v*x2+v*v*v*x3,z*z*z*y0+3*z*z*v*y1+3*z*v*v*y2+v*v*v*y3);return p>=0&&TP[p]==TP[q]&&ND<.0032})});
 lk[o]=x0;lk[o+1]=y0;lk[o+2]=x1;lk[o+3]=y1;lk[o+4]=x2;lk[o+5]=y2;lk[o+6]=x3;lk[o+7]=y3;lk[o+8]=rr();lk[o+9]=W.r[m]||.0013;lk[o+10]=W.r[q]||.0013;lk[o+11]=Math.hypot(x3-x0,y3-y0);lp[2*nk]=m;lp[2*nk+1]=q;nk++}
var LR=new Int32Array(NTP+1);for(j=0;j<by.length;j++){shuffle(by[j]);by[j].sort(function(a,b){return TP[a[0]]-TP[b[0]]});yield;for(k=0;k<by[j].length;k++){strand(by[j][k]);LR[TP[by[j][k][0]]+1]=nk;if(!(k&31))yield}}for(i=0;i<NTP;i++)LR[i+1]=Math.max(LR[i+1],LR[i]);by=null;
function leg(x,y,X,Y,n,back){var d=Math.hypot(X-x,Y-y),l=Math.hypot(n[0]-X,n[1]-Y)+1e-9,cx=.35*(x+X)/2+.65*(X-(n[0]-X)/l*d*.55),cy=.35*(y+Y)/2+.65*(Y-(n[1]-Y)/l*d*.55),o=[];for(var k=0;k<=8;k++){var t=k/8,z=1-t;o.push([z*z*x+2*z*t*cx+t*t*X,z*z*y+2*z*t*cy+t*t*Y])}for(k=1;k<8;k++)if(near(o[k][0],o[k][1])<0||ND>.0036){o=o.map(function(p,k){return[x+(X-x)*k/8,y+(Y-y)*k/8]});break}if(back)o.reverse();return[].concat.apply([],o)}
function vessel(w,e){var m=e[0],q=e[1],x0=P[2*m],y0=P[2*m+1],x3=P[2*q],y3=P[2*q+1],ra=ring[TP[m]],rb=ring[TP[q]],best=1e9,A=-1,B=-1,k;ra.forEach(function(u){var d0=Math.hypot(w.x[u]-x0,w.y[u]-y0)*1.5;rb.forEach(function(v){var d=d0+w.D[u*w.n+v]+Math.hypot(w.x[v]-x3,w.y[v]-y3)*1.5;if(d<best){best=d;A=u;B=v}})});if(A<0)return;
 var a=[],u=A,g=0;while(u!=B&&g++<200){var n=w.N[u*w.n+B];if(n<0)break;var E=w.G.get(u*w.n+n),p=E[0],c=p.length/2;for(k=1;k<c;k++){var z=E[1]>0?k:c-1-k;a.push(p[2*z],p[2*z+1])}u=n}var c0=a.length,XA=w.x[A],YA=w.y[A],XB=w.x[B],YB=w.y[B],nA=c0>2?[a[Math.min(6,c0-2)],a[Math.min(7,c0-1)]]:[x3,y3],nB=c0>2?[a[Math.max(0,c0-8)],a[Math.max(1,c0-7)]]:[x0,y0];a=leg(x0,y0,XA,YA,nA).concat(a,leg(x3,y3,XB,YB,nB,1));
 var o=resample(a,null,false,1-VV);o.p.length=VV*2;o.p[VV*2-2]=x3;o.p[VV*2-1]=y3;ve.set(smooth(o.p,3,false,.6),nv*VV*2);vp[2*nv]=m;vp[2*nv+1]=q;vl[2*nv]=W.r[q];vl[2*nv+1]=o.L;nv++}
var VG=[],VL=[.045,.11,1];function group(a,b){var g=new Map(),o=[],n=nv-a,E=ve.slice(a*80,nv*80),Q=vp.slice(2*a,2*nv),L=vl.slice(2*a,2*nv),i,q;for(i=0;i<n;i++){var y=TP[Q[2*i]]*1000+TP[Q[2*i+1]],e=g.get(y);if(!e){g.set(y,e={i:[],l:0,k:y,b:[9,9,-9,-9]});o.push(e)}e.i.push(i);e.l=Math.max(e.l,L[2*i+1]);for(q=0;q<80;q+=2){var X=E[80*i+q],Y=E[80*i+q+1];e.b[0]=Math.min(e.b[0],X);e.b[1]=Math.min(e.b[1],Y);e.b[2]=Math.max(e.b[2],X);e.b[3]=Math.max(e.b[3],Y)}}
 o.forEach(function(e){e.c=e.l<VL[0]?0:e.l<VL[1]?1:2});o.sort(function(a,b){return a.c-b.c||a.k-b.k});var p=a;o.forEach(function(e){VG.push({v0:p,c:e.c,b:e.b});e.i.forEach(function(i){ve.set(E.subarray(80*i,80*i+80),80*p);vp[2*p]=Q[2*i];vp[2*p+1]=Q[2*i+1];vl[2*p]=L[2*i];vl[2*p+1]=L[2*i+1];p++});VG[VG.length-1].v1=p})}
for(j=0;j<bx.length;j++){var v0=nv;shuffle(bx[j]);yield;for(k=0;k<bx[j].length;k++){vessel(ways[j],bx[j][k]);if(!(k&15))yield}group(v0);yield}bx=ways=null;
var TV=yield*tex(ve,2,nv*VV);ve=null;var TW=yield*tex(pad(nv,4),4,nv),TL=yield*tex(lk,4,nk*3);lk=null;var del=new Float32Array(nk*2),TD=yield*tex(pad(nk,2),2,nk),dRef=null,dVer=null;
/* the strands that end in one question */
var fq0=-1,fql=null;function strands(p){if(p===fq0)return fql;fq0=p;fql=[];for(var i=0;i<nk;i++)if(lp[2*i+1]==p)fql.push([0,i]);for(i=0;i<nv;i++)if(vp[2*i+1]==p)fql.push([1,i]);return fql}
function delays(w){var d=w&&w.delay;if(!d||(d===dRef&&w.version===dVer))return;dRef=d;dVer=w.version;var tq=new Float32Array(2048);W.topics.forEach(function(t,x){var s=0;for(var q=t.p0;q<t.p1;q++)s+=d[q];tq[x]=s/(t.p1-t.p0)});gl.bindTexture(3553,TT.t);gl.texSubImage2D(3553,0,0,0,2048,1,gl.RED,5126,tq);for(var i=0;i<lp.length;i++)del[i]=d[lp[i]];var f=new Float32Array(TD.w*TD.h*2);f.set(del);gl.bindTexture(3553,TD.t);gl.texSubImage2D(3553,0,0,0,TD.w,TD.h,gl.RG,5126,f);f=new Float32Array(TW.w*TW.h*4);for(i=0;i<nv;i++){f[4*i]=d[vp[2*i]];f[4*i+1]=d[vp[2*i+1]];f[4*i+2]=vl[2*i+1];f[4*i+3]=vl[2*i]}gl.bindTexture(3553,TW.t);gl.texSubImage2D(3553,0,0,0,TW.w,TW.h,gl.RGBA,5126,f)}
/* the programs must be there before the first picture */
for(i=0;i<PR.length;i++){while(KH&&!gl.getProgramParameter(PR[i][0],KH.COMPLETION_STATUS_KHR))yield'wait';if(!gl.getProgramParameter(PR[i][0],35714))console.log('tissue link',gl.getProgramInfoLog(PR[i][0]),gl.getShaderInfoLog(PR[i][1]),gl.getShaderInfoLog(PR[i][2]));yield}
/* the graphics card meets each program once, unseen, one in a frame: the first picture then comes without a halt */
[[pF,TFb,TO],[pH,TM[0],TT],[pV,TV,TW],[pL,TL,TD],[pS,TS[0],TT],[pM,TM[0],TT]].forEach(function(z){warm.push(function(v){var P=z[0];layer(v.W,v.H);gl.useProgram(P.p);gl.activeTexture(33985);gl.bindTexture(3553,z[2].t);gl.uniform1i(P.u('B'),1);gl.activeTexture(33984);gl.bindTexture(3553,z[1].t);gl.uniform1i(P.u('A'),0);gl.uniform4f(P.u('V'),0,0,1,0);gl.uniform2f(P.u('S'),v.W,v.H);gl.uniform1i(P.u('J'),1);gl.uniform1i(P.u('M'),15);gl.uniform1f(P.u('gain'),0);gl.uniform1i(P.u('stp'),1);gl.enable(3042);gl.blendFunc(1,771);gl.bindVertexArray(vao);gl.uniform1i(P.u('base'),0);gl.drawArraysInstanced(5,0,32,1);lay();gl.bindVertexArray(null)})});
for(i=0;i<25&&warm.length;i++)yield'wait';
function ss(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function draw(view,wave){var h=view.h,D=h*Math.hypot(1,view.W/view.H),px=2*h/view.H,ca=Math.cos(view.roll||0),sa=Math.sin(view.roll||0),ax=view.W/view.H*h,ex=Math.abs(ca)*ax+Math.abs(sa)*h,ey=Math.abs(sa)*ax+Math.abs(ca)*h,i,run=[],a=-1;delays(wave);if(view.ink!=null&&view.ink<.004)return;
 /* the topics in the picture, as runs of neighbours in the lists */
 for(i=0;i<=NTP;i++){var on=i<NTP&&Math.abs(TB[4*i]-view.x)<TB[4*i+2]+ex&&Math.abs(TB[4*i+1]-view.y)<TB[4*i+3]+ey;if(on&&a<0)a=i;else if(!on&&a>=0){run.push([a,i]);a=-1}}
 layer(view.W,view.H);gl.bindVertexArray(vao);gl.enable(3042);gl.blendFunc(1,771);gl.disable(2929);
 var close=ss(.0022,.011,h),far_=ss(.10,.55,h),fine=.42+.58*ss(.02,.12,h),hair=Math.max(1.35,1.75*view.H/900/Math.max(1,view.H/view.W)),cur;
 function use(P,A,J,M,gain,t,wf){var n=Math.floor(t||0),wo=1-((t||0)-n);cur=P;gl.useProgram(P.p);gl.activeTexture(33985);gl.bindTexture(3553,(P==pF?TO:TT).t);gl.uniform1i(P.u('B'),1);gl.activeTexture(33984);gl.bindTexture(3553,A.t);gl.uniform1i(P.u('A'),0);gl.uniform4f(P.u('V'),view.x,view.y,h,view.roll||0);gl.uniform2f(P.u('S'),view.W,view.H);gl.uniform1i(P.u('J'),J);gl.uniform1i(P.u('M'),M);gl.uniform1f(P.u('gain'),gain*(view.ink==null?1:view.ink));gl.uniform1f(P.u('cap'),P==pF||P==pL||P==pV?hair:P==pH?hair*1.1:P==pM?hair*1.6:hair*(h<.05?1.9:4));gl.uniform4f(P.u('uW'),wave&&wave.time||0,wave&&wave.BEAT||4.4,wave&&wave.MOVE||.85,0);gl.uniform1f(P.u('on'),dRef?1:0);gl.uniform2f(P.u('far'),close,P==pS?1:fine);
  P.J=J;P.M=M;P.s=1<<n;gl.uniform1i(P.u('stp'),P.s);gl.uniform1f(P.u('wo'),wo);gl.uniform1f(P.u('wf'),(wf||1)*P.s*2/(1+wo))}
 function go(a,b){var q=Math.ceil(a/cur.s),n=Math.ceil(b/cur.s)-q;if(n<=0)return;gl.uniform1i(cur.u('base'),q);gl.drawArraysInstanced(5,0,(cur.M+1)*2,n*cur.J)}
 function all(R){for(var i=0;i<run.length;i++)go(R[run[i][0]],R[run[i][1]])}
 /* how far a line of this width may be thinned out: until what is left is about .6 pixels wide */
 function thin(w,m){return Math.max(0,Math.min(m,Math.log2(.6*px/w)))}
 function clampM(l,a,b){return Math.round(Math.max(a,Math.min(b,l)))}
 var g=h>.3?2:h>.13?1:0;
 /* fibres: under everything */
 var fg=close*(.80+.2*far_)*(1-.44*ss(.24,.42,h));if(fg>.01){use(pF,TFb,h>.045?1:h>.018?2:4,h>.13?clampM(.03/px/11,3,15):h>.045?15:45,fg,h>.045?thin(.00013*fine,3):0);all(FR)}
 /* shading */
 var hg=ss(.0025,.012,h)*(1-ss(.16,.5,h));if(hg>.01){use(pH,TM[g],g?6:h>.045?5:9,h>.09?2:h>.045?4:6,hg*.9,0,g==2?3.33:g?1.67:1);all(MR[g])}
 /* links */
 function second(T,own,thin){gl.activeTexture(33985);gl.bindTexture(3553,T.t);gl.uniform1i(cur.u('B'),1);gl.uniform1f(cur.u('own'),own);gl.uniform1f(cur.u('thin'),thin)}
 var lg=ss(.003,.014,h),less=1-.7*ss(.55,.85,h),J1=h>.05?1:3;if(lg>.01){var vt=J1>1?0:thin(.00017*fine,3),v=0;for(i=0;i<3;i++){var u0=-1,first=true;for(v=0;v<=VG.length;v++){var e=VG[v],b=e&&e.b;if(e&&e.c==i&&b[0]<view.x+ex+.002&&b[2]>view.x-ex-.002&&b[1]<view.y+ey+.002&&b[3]>view.y-ey-.002){if(u0<0)u0=e.v0;else if(e.v0!=u1){flush();u0=e.v0}var u1=e.v1}}flush()}
  use(pL,TL,J1,h>.09?clampM(.05/px/12,4,14):30,.9*lg*(1-.55*far_)*less,J1>1?0:thin(.00014*fine,3));second(TD,0,fine*1.15);all(LR)}
 function flush(){if(u0<0)return;if(first){first=false;use(pV,TV,J1,h>.05?clampM(Math.min(.3,VL[i])/px/13,5,60):i?117:39,lg*(1-.35*far_)*less,vt);second(TW,0,fine*1.15)}go(u0,u1);u0=-1}
 /* the strands of the question in the middle, hair by hair */
 var fq=strands(view.focus),fo=1-ss(.05,.12,h);if(fq&&fo>.01)[[pL,TL,TD,0],[pV,TV,TW,1]].forEach(function(z){use(z[0],z[1],h>.05?2:h>.02?4:h>.006?9:18,z[3]?400:200,fo);second(z[2],1,.22+.6*ss(.002,.02,h));fq.forEach(function(e){if(e[0]==z[3])go(e[1],e[1]+1)})});
 /* sheaths */
 var J=h>.7?3:h>.25?4:h>.13?10:h>.05?14:30,mg=D+.01,l=Math.hypot(view.x,view.y),sth=STH[g];use(pS,TS[g],J,h>.09?2:h>.045?3:h>.012?6:18,1,0,h>.7?1.33:h>.25?2:h>.13?1.4:1);if(D<.45){var t=th(view.x,view.y),dw=Math.asin(Math.min(1,mg/Math.max(l-.0,.3)));rng(t-dw,t+dw)}else go(0,sth.length);
 function rng(a,b){if(a<0){rng(a+T2,T2);a=0}if(b>T2){rng(0,b-T2);b=T2}go(idx(a),idx(b))}function idx(v){var a=0,b=sth.length;while(a<b){var m=a+b>>1;sth[m]<v?a=m+1:b=m}return a}
 /* membranes */
 use(pM,TM[g],h>.4?1:h>.09?3:h>.012?7:13,h>.09?2:h>.045?4:h>.012?6:20,1);all(MR[g]);
 lay();gl.bindVertexArray(null)}
return{draw:draw,info:{cells:loops,membrane:nm,sheath:ns_,fibres:nf,links:nl}}}
}
