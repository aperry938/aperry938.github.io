/* Enso(gl,WORLD): the far end of the zoom and the loop. draw(view,wave) from Z 2.6 up; loop(k,{a,b}) k 0..1 (when not called, k = Z-4).
   over(view,wave), after the grain: the hairs of the brush and its dry streaks, from Z 3.3 up.
   What the points (dial.js) should do here, so that the stroke is truly made of them:
   - multiply each point's alpha with inkAt(place) from Enso.INK (GLSL, same function the body uses), weight ss(3,4,Z): grain darker where the ink pools, thin where the brush ran dry.
   - in the loop (k>0) move each point with openAt(place,k) from Enso.INK and fade it: alpha *= 1-smoothstep(.30,.62,k). The strands carry the circle on from there.
   - the camera of main.js closes in on the empty centre while the circle keeps radius 1, so the new question's 30-day ring (radius 1 in the same units) lies exactly under it all the way:
     the stroke thins onto that ring, and from k .8 on the ring belongs to the new dial alone. */
function Enso(gl,WD){
var small=Math.min(innerWidth,innerHeight)<560,NS=small?380:600,i,j;
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}var R=rng(5);function gs(){return Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.28318*R())}
function ss(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
var HEAD='#version 300 es\nprecision highp float;uniform vec4 V;uniform vec2 S;uniform float K,Zz,G;'+
'vec2 toClip(vec2 w){vec2 d=w-V.xy;float c=cos(V.w),s=sin(V.w);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);return d/V.z/vec2(S.x/S.y,1.);}const vec3 ink=vec3(.094,.122,.106),pine=vec3(.204,.384,.282),paper=vec3(.945,.949,.925);\n'+Enso.INK;
var EDGE='in vec4 col;in float side;in float wd;out vec4 f;void main(){float e=1.-smoothstep(wd-1.1,wd,abs(side)),a=col.a*e;f=vec4(col.rgb*a,a);}';
/* from two neighbouring places on a line (world) to a strip W pixels wide */
var LINE='float sd=float(gl_VertexID%2)*2.-1.;vec2 c1=toClip(q),c2=toClip(q2),d=(c2-c1)*S;d/=max(length(d),1e-6);float w_=max(W,1.);al*=min(1.,W);wd=w_*.5+.75;side=sd*wd;gl_Position=vec4(c1+vec2(-d.y,d.x)*sd*wd*2./S,0.,1.);';
function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log('enso shader',gl.getShaderInfoLog(x));return x}
function prog(v,f){var P=gl.createProgram();gl.attachShader(P,sh(35633,HEAD+v));gl.attachShader(P,sh(35632,HEAD+f));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))console.log('enso link',gl.getProgramInfoLog(P));var u={};return{p:P,u:function(n){return n in u?u[n]:u[n]=gl.getUniformLocation(P,n)}}}
/* ---- the strands: two hands of hair in one brush, ink and pine, crossing as in the circle at the top of the page ---- */
var pS=prog(`layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform float M;uniform vec2 sr;uniform vec3 uB;uniform float dl[65];out vec4 col;out float side;out float wd;
void main(){float x=float(gl_VertexID/2)/M,g=a.w,vh=laneAt(.09,a.x,a.y,g)*halfAt(.09),vt=laneAt(.97,a.x,a.y,g)*halfAt(.97),st=headW(vh)*.80-.006+.012*b.x-.03*opened(K),end=tailW(vt)+.02+.09*b.z*b.z,s=clamp(mix(sr.x,sr.y,x),st,end);
#define AT(s) openAt(strandAt(s,a.x,a.y,g),K)
vec2 q=AT(s),q2=AT(s+.0015);float run=smoothstep(.10,.95,s),dry=ns(s*15.+a.x*1.5,a.y*133.)*.6+ns(s*150.,a.y*71.)*.4,W=a.z*(.55+.9*ns(s*13.,a.y*57.))*S.y/900.;
float al=b.y*mix(1.,smoothstep(.34,.70,dry),.42+.56*run)*(1.-.38*run)*smoothstep(st,st+.018+.30*opened(K),s)*(1.-smoothstep(end-.17,end,s))*(1.+1.3*smoothstep(.72,.94,s))*G;
float e=opened(K);al*=pow(1.-e,1.6)*mix(1.-step(.86,h1(a.y*5.3)),1.,smoothstep(3.5,4.,Zz));float dz=clamp(s,0.,.999)*64.;int bi=int(dz);float d0=mix(dl[bi],dl[bi+1],fract(dz)),lit=uB.z*(1.-e)*smoothstep(.10,.0,abs(uB.x-d0))*(.6+.4*a.y);al*=1.+.35*lit;W*=1.+.2*lit;
`+LINE+`col=vec4(mix(ink,pine*1.02,min(1.,g+.8*lit*step(.5,b.x))),min(1.,al));}`,EDGE);
var pP=prog(`uniform float M;uniform vec2 sr;out vec2 sv;void main(){float s=mix(sr.x,min(sr.y,1.1),float(gl_VertexID/2)/M),v=float(gl_VertexID%2)*2.-1.;sv=vec2(s,v);gl_Position=vec4(toClip(openAt(placeAt(s,v),K)),0.,1.);}`,
`in vec2 sv;out vec4 f;void main(){float run=smoothstep(.1,.95,sv.x),a=dryAt(sv.x,sv.y)*mix(.42,.80,run)*(1.-smoothstep(.88,.99,abs(sv.y)))*G*(1.-smoothstep(.12,.55,K));f=vec4(paper,1.)*a;}`);
var at=[];for(i=0;i<NS;i++){var g=R()<.13?1:0,hv=R()<.10;at.push(Math.max(-2.2,Math.min(2.2,gs()*.8)),R(),hv?1.9:.45+R()*.85,g,R(),(hv?.30:.035+.12*R())*(g?1.25:1),R(),0)}
/* ---- the wash under them: one soft body, darker where the ink pooled at the rim ---- */
var pB=prog(`uniform float M;uniform vec2 sr;out vec2 sv;void main(){float s=mix(sr.x,min(sr.y,1.1),float(gl_VertexID/2)/M),v=float(gl_VertexID%2)*2.-1.;sv=vec2(s,v*1.12);gl_Position=vec4(toClip(openAt(placeAt(s,v*1.12),K)),0.,1.);}`,
`in vec2 sv;out vec4 f;void main(){float a=body(sv.x,sv.y,smoothstep(3.35,3.95,Zz))*G*(1.-smoothstep(.12,.62,K));f=vec4(ink,1.)*a;}`);
/* ---- the foundation text: one mark for each hundred words, on one line through the middle ---- */
var pT=prog(`layout(location=0)in vec4 a;out vec4 col;out float side;out float wd;uniform float tk;void main(){float e=float(gl_VertexID/2),s=mix(a.x,a.y,e);vec2 q=openAt(placeAt(s,.05*sin(s*17.)+.03*sin(s*41.)),K),q2=openAt(placeAt(s+.0004,.05*sin(s*17.)+.03*sin(s*41.)),K);float W=tk*S.y/900.,al=mix(.95,.5,smoothstep(3.2,4.,Zz))*G*(1.-smoothstep(.70,.95,s))*(1.-smoothstep(0.,.4,K));`+LINE+`col=vec4(paper,al);}`,EDGE);
/* ---- terms that two apps share: hair over the empty middle; and the green trace of the loop ---- */
var CURVE='vec2 bz(vec4 a,float b,float t){vec2 m=(a.xy+a.zw)*.5*b;return mix(mix(a.xy,m,t),mix(m,a.zw,t),t);}';
var pC=prog(CURVE+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform float M;out vec4 col;out float side;out float wd;void main(){float t=float(gl_VertexID/2)/M;vec2 nn=normalize(vec2(a.y-a.w,a.z-a.x));
#define HR(t) (bz(a,b.x,t)+nn*b.z*sin(6.2831853*(t)))
vec2 q=HR(t),q2=HR(t+.01);float W=(.75+.55*ns(t*4.,b.y*90.))*S.y/900.,al=b.y*G*(1.-smoothstep(.12,.42,K))*(.65+.35*abs(2.*t-1.));`+LINE+`col=vec4(ink,al);}`,EDGE);
var pG=prog(CURVE+`uniform vec4 ab;uniform vec2 ht;uniform float M,al0;out vec4 col;out float side;out float wd;void main(){float t=mix(ht.x,ht.y,float(gl_VertexID/2)/M);vec2 q=bz(ab,-1.,t),q2=bz(ab,-1.,t+.004);float hd=smoothstep(ht.y-.16,ht.y,t),W=(1.3+1.7*hd)*S.y/900.,al=al0*(.45+.55*hd);`+LINE+`col=vec4(pine,al);}`,EDGE);
/* ---- the one line the stroke becomes: the 30-day ring ---- */
var pR=prog(`uniform float M,rw,ra;out vec4 col;out float side;out float wd;void main(){float s=float(gl_VertexID/2)/M;vec2 q=openAt(placeAt(s,.18*sin(s*9.)),K),q2=openAt(placeAt(s+.001,.18*sin(s*9.)),K);float e=opened(K),W=rw*mix(.7+.6*ns(s*11.,3.),1.,e),al=ra*mix(smoothstep(0.,.02,s)*(1.-smoothstep(.93,1.,s)),1.,smoothstep(.55,.95,K));`+LINE+`col=vec4(ink,al);}`,EDGE);
var pD=prog(`uniform float rad;out vec2 u;void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;u=c*(rad+1.5);gl_Position=vec4(toClip(V.xy)+u*2./S,0.,1.);}`,`uniform float rad,al0;in vec2 u;out vec4 f;void main(){float a=(1.-smoothstep(rad-.7,rad+.7,length(u)))*al0;f=vec4(mix(pine,ink,smoothstep(.3,.6,K)),1.)*a;}`);
var dl=new Float32Array(65),dv=-1;function breath(w){if(!w||!w.delay||w.version===dv)return;dv=w.version;var c=new Float32Array(65),i,x;dl.fill(0);for(i=0;i<WD.P.length/2;i+=7){x=along(i);if(x<1){x=Math.round(x*64);dl[x]+=w.delay[i];c[x]++}}for(i=0;i<65;i++)dl[i]=c[i]?dl[i]/c[i]:3;var e=[];for(i=0;i<65;i++)e.push([(dl[Math.max(0,i-2)]+dl[Math.max(0,i-1)]+dl[i]+dl[Math.min(64,i+1)]+dl[Math.min(64,i+2)])/5,i]);e.sort(function(a,b){return a[0]-b[0]});e.forEach(function(a,n){dl[a[1]]=n/64})}
function vao(d,n){var v=gl.createVertexArray();gl.bindVertexArray(v);var b=gl.createBuffer();gl.bindBuffer(34962,b);gl.bufferData(34962,new Float32Array(d),35044);for(var l=0;l<n/4;l++){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,5126,false,n*4,l*16);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);return{v:v,n:d.length/n}}
/* where each app lies along the stroke, from its own points */
var A0=122*Math.PI/180,SP=300*Math.PI/180,P=WD.P,tx=[];function along(p){return((A0-Math.atan2(P[p*2+1],P[p*2]))%6.2831853+6.2831853)%6.2831853/SP}
WD.apps.forEach(function(a){var v=[],st=Math.max(1,(a.p1-a.p0)/400|0),p;for(p=a.p0;p<a.p1;p+=st){var s=along(p);v.push(s>1.1?0:s)}v.sort(function(x,y){return x-y});a.s0=v[v.length*.02|0];a.s1=v[v.length*.98|0]});
var ord=WD.apps.slice().sort(function(a,b){return a.s0-b.s0});ord.forEach(function(a,x){var n=Math.round(a.w/100),s0=x?(ord[x-1].s1+a.s0)/2:.004,s1=x<ord.length-1?(a.s1+ord[x+1].s0)/2:.992,l=(s1-s0-.0012)/n;for(j=0;j<n;j++){var o=s0+.0006+l*j;tx.push(o,o+l*(.42+.40*R()),0,0)}});
/* chords: real shared terms, the ones that cross furthest, never two from the same app */
var sh_=[],k;for(k=0;k<WD.shared.length;k+=2){var a=WD.shared[k],b=WD.shared[k+1],x=P[a*2]+P[b*2],y=P[a*2+1]+P[b*2+1];sh_.push([Math.hypot(x,y),a,b])}sh_.sort(function(x,y){return x[0]-y[0]});
var cnt={},ch=[],dirs=[];function app(p){return WD.topics[WD.T[p]].app}sh_.slice().sort(function(x,y){return Math.abs(x[0]-1.12)-Math.abs(y[0]-1.12)}).forEach(function(e){var a=app(e[1]),b=app(e[2]),A=e[1]*2,B=e[2]*2,di;if(e[0]<.80||e[0]>1.62||ch.length>=5*8||cnt[a]||cnt[b])return;di=Math.atan2(P[A+1]+P[B+1],P[A]+P[B]);if(dirs.some(function(o){return Math.abs(Math.sin((o-di)/2))<.24}))return;dirs.push(di);cnt[a]=cnt[b]=1;ch.push(P[A],P[A+1],P[B],P[B+1],.74+.2*R(),.30+.14*R(),(R()<.5?-1:1)*(.05+.07*R()),0)});
var way=sh_.length?[sh_[0][1],sh_[0][2]]:[0,1];
var vS=vao(at,8),vT=vao(tx,4),vC=vao(ch.length?ch:[0,0,0,0,0,0,0,0],8),v0=gl.createVertexArray(),forced=null;
/* a small screen has a narrower stroke for the same hairs: less ink in each */function thin(v){return Math.max(.45,Math.min(1.1,Math.pow(v.H/(small?2.67:1.3)/692,.6)))}
function hairs(w,G){var M=small?230:340,bt=(w&&w.BEAT||4.4)*6,ph=(w&&w.time||0)/bt;use(pS,G);gl.uniform1f(pS.u('M'),M);gl.uniform3f(pS.u('uB'),(ph-Math.floor(ph))*1.5-.12,0,w&&w.delay&&w.version>0?1:0);gl.uniform1fv(pS.u('dl'),dl);gl.bindVertexArray(vS.v);gl.drawArraysInstanced(5,0,(M+1)*2,vS.n)}
var v,Z,k,g,sr,cl;function prep(x){v=x;Z=v.Z;k=forced!=null?forced:Math.max(0,Math.min(1,Z-4));if(Z<2.55&&!forced)return false;g=ss(2.6,3.75,Z);cl=ss(3.3,3.9,Z);sr=[0,1.12];var asp=v.W/v.H,dc=Math.hypot(v.x,v.y),reach=v.h*Math.hypot(1,asp)*1.08;
 if(reach<dc*.8){var sc=((A0-Math.atan2(v.y,v.x))%6.2831853+6.2831853)%6.2831853/SP,da=Math.asin(Math.min(1,reach/dc))/SP;if(sc>1.15)sc-=6.2831853/SP;sr=[Math.max(0,sc-da),Math.min(1.12,sc+da)];if(sr[1]<=sr[0])sr=[0,1.12]}return true}
function use(p,G){gl.useProgram(p.p);gl.uniform4f(p.u('V'),v.x,v.y,v.h,v.roll||0);gl.uniform2f(p.u('S'),v.W,v.H);gl.uniform1f(p.u('K'),k);gl.uniform1f(p.u('Zz'),Z);gl.uniform1f(p.u('G'),G);gl.uniform2f(p.u('sr'),sr[0],sr[1])}
function over(x,w){if(!prep(x)||cl<=0||k>.999)return;gl.enable(3042);gl.blendFunc(1,771);hairs(w,cl*thin(v));gl.bindVertexArray(v0);if(k<.56){use(pP,cl);gl.uniform1f(pP.u('M'),400);gl.drawArrays(5,0,802)}gl.bindVertexArray(null)}
function draw(x,w){breath(w);if(x.link&&!forced)way=x.link;if(!prep(x))return;
 gl.enable(3042);gl.blendFunc(1,771);gl.bindVertexArray(v0);
 if(k<.56){use(pB,ss(2.9,3.9,Z));gl.uniform1f(pB.u('M'),400);gl.drawArrays(5,0,802)}
 if(cl<1)hairs(w,g*(2.4-1.4*ss(3,4,Z))*thin(v)*(1-cl));
 if(ch.length&&k<.43&&Z>3.2){use(pC,ss(3.3,4,Z));gl.uniform1f(pC.u('M'),48);gl.bindVertexArray(vC.v);gl.drawArraysInstanced(5,0,98,vC.n)}
 if(k<.41){use(pT,g);gl.uniform1f(pT.u('tk'),1.1+1.1*(1-ss(2.8,4,Z)));gl.bindVertexArray(vT.v);gl.drawArraysInstanced(5,0,4,vT.n)}
 gl.bindVertexArray(v0);
 if(k>0){var hd=ss(.0,.30,k),tl=.5*ss(.26,.46,k),hh=hd-(hd-.5)*ss(.26,.46,k),a=way[0],b=way[1],dot=ss(.14,.22,k)*(1-ss(.30,.50,k));
  if(k<.46){use(pG,1);gl.uniform4f(pG.u('ab'),P[a*2],P[a*2+1],P[b*2],P[b*2+1]);gl.uniform2f(pG.u('ht'),tl,hh);gl.uniform1f(pG.u('al0'),.95*(1-ss(.40,.46,k)));gl.uniform1f(pG.u('M'),90);gl.drawArrays(5,0,182)}
  use(pR,1);gl.uniform1f(pR.u('M'),360);gl.uniform1f(pR.u('rw'),1+2.4*(1-ss(.35,1,k)));gl.uniform1f(pR.u('ra'),ss(.42,.78,k)*(1-ss(.84,1,k))*.9);gl.drawArrays(5,0,722);
  if(dot>0){use(pD,1);gl.uniform1f(pD.u('rad'),(2.2+2.6*ss(.2,.5,k))*v.H/900);gl.uniform1f(pD.u('al0'),dot);gl.drawArrays(5,0,4)}}
 gl.bindVertexArray(null)}
return{draw:draw,over:over,loop:function(k,o){forced=k;if(o)way=[o.a,o.b]},way:function(){return way},chords:vC.n}}
/* the shape of the stroke, the same numbers as world.py; s 0..1 along it, v -1..1 across it */
Enso.INK=`
float h1(float n){return fract(sin(n)*43758.5453);}float ns(float x,float k){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i+k*17.31),h1(i+1.+k*17.31),f);}
float halfAt(float s){s=clamp(s,0.,1.);return .128*pow(1.-exp(-(s+.004)*26.),.6)*(.80+.20*sin(3.14159*(s*1.25+.05)))*(1.-.62*pow(clamp((s-.72)/.28,0.,1.),1.6));}
vec2 placeW(float s,float w){float th=2.1293017-5.2359878*s,r=1.+.012*sin(th*2.+.6)+w;return r*vec2(cos(th),sin(th));}vec2 placeAt(float s,float v){return placeW(s,v*halfAt(s));}
vec2 whereIs(vec2 p){float t=mod(2.1293017-atan(p.y,p.x),6.2831853),s=t/5.2359878,th=2.1293017-t;return vec2(s,(length(p)-1.-.012*sin(th*2.+.6))/halfAt(s));}
/* two hands of hair cross twice on the way round; g 0 ink, 1 pine */
float laneAt(float s,float u,float id,float g){float a=2.*(2.1293017-5.2359878*s),n2=step(.62,id),c=mix(.14*sin(a+.7),mix(.60*sin(a+3.6),-.48*sin(a*.5+1.1),n2),g),w=mix(.80*(.80+.20*cos(a+2.2)),.055+.05*cos(a+5.1),g),x=c+u*w+.16*(ns(s*7.,id*91.)-.5)*mix(1.,.35,g);x/=pow(1.+pow(abs(x),7.),.142857);return x*(1.+1.1*smoothstep(.78,1.06,s));}
vec2 strandAt(float s,float u,float id,float g){float w=max(halfAt(max(s,.026)),.060*smoothstep(.72,.98,s));return placeW(s,laneAt(s,u,id,g)*w*(1.01+.10*smoothstep(.86,1.,h1(id*5.3))*ns(s*5.,id*37.)));}
/* how much ink lies at a place: pooled rim, dry streaks along the stroke, less and less ink towards the tail */
float streak(float s,float v){return ns(v*17.+2.6*ns(s*4.,2.)+9.,1.)*.50+ns(v*46.+ns(s*9.,4.)*2.+70.,5.)*.32+ns(s*12.+v*3.,7.)*.18;}float tailW(float w){return 1.+.030*sin(w*210.+1.)+.022*sin(w*487.+2.)+.016*sin(w*1130.)-.35*abs(w);}float headW(float w){return .010+18.*(w-.004)*(w-.004)+.0035*sin(w*330.);}
/* the dry places: paper shows through in long thin streaks, more of them the longer the brush has run */
float dryAt(float s,float v){float run=smoothstep(.12,.95,s);return smoothstep(.60-.10*run,.76-.12*run,ns(v*27.+1.6*ns(s*3.,11.)+40.,12.)*.62+ns(s*6.+v*2.,13.)*.38)*smoothstep(.14,.34,s);}
float inkAt(vec2 p){vec2 q=whereIs(p);float s=q.x>1.1?0.:q.x,v=q.y,run=smoothstep(.06,.95,s),rim=smoothstep(.78,.98,abs(v)),k=smoothstep(.34+.10*run,.62+.06*run,streak(s,v));return max(.05,mix(mix(.95,.55,run),1.,k)*mix(1.,k,.45+.5*run)*(1.-.35*run)+.45*rim*(1.-run))*(1.-.75*smoothstep(tailW(v*halfAt(s))-.16,tailW(v*halfAt(s)),s))*(1.-.8*dryAt(s,v));}
float body(float s,float v,float w){float run=smoothstep(.10,.95,s),e=1.-smoothstep(.955,1.02,abs(v)+.05*(ns(s*60.,v>0.?3.:8.)-.5)),k=smoothstep(.24+.24*run,.50+.16*run,streak(s,v)),d=dryAt(s,v),rim=exp(-pow((1.-abs(v))*9.,2.))*(v>0.?1.:.6);
float deep=mix(.90,.62,run)*mix(1.,k,.22+.70*run)*(1.-.62*d)+.5*rim*(1.-.7*run),pale=mix(.20,.09,run)*mix(1.,k,.35+.6*run)+rim*mix(.30,.05,run);return min(.96,mix(pale,deep,w))*e*smoothstep(-.005,.004,s-headW(v*halfAt(s)))*(1.-smoothstep(tailW(v*halfAt(s))-.14,tailW(v*halfAt(s)),s));}
/* the loop: the circle opens outward, closes its gap and thins to one line */
float opened(float k){float x=clamp((k-.34)/.46,0.,1.);return x*x*(3.-2.*x);}
vec2 openAt(vec2 p,float k){float e=opened(k);if(e<=0.)return p;float t=mod(2.1293017-atan(p.y,p.x)+.05,6.2831853)-.05,r=length(p),th=2.1293017-t*mix(1.,1.2,smoothstep(.0,.8,e));return mix(r,1.,e)*vec2(cos(th),sin(th));}
`;
