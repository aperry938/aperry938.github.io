/* Wave(WORLD): the score. Nothing moves unless something real moved it.
   One clock. Every BEAT the question in focus is answered (moment 0). The impulse leaves it along its real links to study materials (fast, along the fibre),
   from them to their other questions, and through the tissue from neighbour to neighbour (slow); a wall between topics, areas and apps holds it back a little,
   so a cell answers as one body, then the next cell; shared terms carry it to other apps. The way is measured once per focus (shortest path over the real graph),
   then turned into time so that every scale has its own bar of about the same length: the impulse leaves at 1.5 s (the runner has landed), has filled the topic at 3.8,
   the exam area at 5.4, the app at 7.2 and the whole stroke at 11.2 (slow at first); inside a bar it reaches about the same number of questions in every moment, so the light is a narrow front.
   Whatever a visitor looks at moves for two to four seconds and then rests until the next answer; from far out the next one sets off while the last is still on its way.
   For others:  wave.time, wave.BEAT, wave.MOVE; wave.delay (Float32Array, seconds, one per point), wave.version (goes up when the delays change);
   wave.buffer(gl) one float per point, ready as a vertex attribute; wave.GLSL (needs nothing else) + wave.uniforms(gl,program) after useProgram:
     float wSince(float delay)  seconds since the wave last passed here, 0..BEAT      float wBeat(float delay)  how many waves have passed here (whole number)
     float wLit(float delay)    0..1, lights up as the wave passes and fades in .6 s     float wStep(float delay)  0..1, the movement itself (starts fast, settles, once per beat)
   For a line give the delay at its two ends to the two ends and call the functions in the fragment shader or per vertex: the light runs along it by itself. */
function Wave(N){
var BEAT=4.5,MOVE=1.3,LEAVE=1.5,AT=[3.8,5.4,7.2,11.2],n=N.P.length/2,P=N.P,T=N.T,TO=N.topics,i,j,k,CELL=.0062,delay=new Float32Array(n),raw=new Float32Array(n),W;
/* neighbours: everything nearer than CELL, in one flat list */
var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(i=0;i<n;i++){x0=Math.min(x0,P[2*i]);x1=Math.max(x1,P[2*i]);y0=Math.min(y0,P[2*i+1]);y1=Math.max(y1,P[2*i+1])}
var gw=Math.ceil((x1-x0)/CELL)+3,gh=Math.ceil((y1-y0)/CELL)+3,head=new Int32Array(gw*gh+1),ord=new Int32Array(n),cell=new Int32Array(n);
for(i=0;i<n;i++){cell[i]=((P[2*i+1]-y0)/CELL|0)*gw+gw+1+((P[2*i]-x0)/CELL|0);head[cell[i]+1]++}for(i=0;i<gw*gh;i++)head[i+1]+=head[i];var fill=head.slice();for(i=0;i<n;i++)ord[fill[cell[i]]++]=i;
/* real links in one flat list, both ways: material to question (kind 0), shared term to another app (kind 1) */
var L=N.links||[],S=N.shared||[],lh=new Int32Array(n+1);for(i=0;i<L.length;i++)lh[L[i]+1]++;for(i=0;i<S.length;i++)lh[S[i]+1]++;for(i=0;i<n;i++)lh[i+1]+=lh[i];
var lt=new Int32Array(L.length+S.length),lk=new Uint8Array(lt.length),lf=lh.slice();function put(a,b,q){lt[lf[a]]=b;lk[lf[a]++]=q}for(i=0;i<L.length;i+=2){put(L[i],L[i+1],0);put(L[i+1],L[i],0)}for(i=0;i<S.length;i+=2){put(S[i],S[i+1],1);put(S[i+1],S[i],1)}
/* shortest way from the focus to everything: buckets, no heap */
var ST=.0004,NB=30000,b0=new Int32Array(NB),nx=new Int32Array(0),nd=new Int32Array(0),nn=0;
function push(p,r){if(r>=raw[p])return;raw[p]=r;if(nn==nx.length){var a=new Int32Array(nn*2+n),b=new Int32Array(nn*2+n);a.set(nx);b.set(nd);nx=a;nd=b}var q=Math.min(NB-1,r/ST|0);nd[nn]=p;nx[nn]=b0[q];b0[q]=nn++}
function dist(a,b){var dx=P[2*a]-P[2*b],dy=P[2*a+1]-P[2*b+1];return Math.sqrt(dx*dx+dy*dy)}
function begin(from,to){raw.fill(1e9);b0.fill(-1);nn=0;push(from,0);return{from:from,to:to,q:0,done:false}}
/* runs for ms milliseconds, then lets the picture go on */
function run(J,ms){var end=ms?performance.now()+ms:0,c0=0,m;for(;J.q<NB;J.q++){var q=J.q;while(b0[q]>=0){if(end&&(++c0&255)==0&&performance.now()>end)return;var e=b0[q];b0[q]=nx[e];var p=nd[e],r=raw[p];if((Math.min(NB-1,r/ST|0))<q)continue;
 for(var l=lh[p];l<lh[p+1];l++){var o=lt[l];push(o,r+(lk[l]?.03+.16*dist(p,o):.0012+.34*dist(p,o)))}
 var tp=TO[T[p]],c=cell[p];for(var dy=-1;dy<=1;dy++)for(var g=c+dy*gw-1,m=head[g],z=head[g+3];m<z;m++){var o2=ord[m];if(o2==p||raw[o2]<=r)continue;var d=dist(p,o2);if(d>CELL)continue;var t2=TO[T[o2]];push(o2,r+(T[o2]==T[p]?d:t2.area==tp.area?d*2+.004:t2.app==tp.app?d*3+.009:d*5+.03))}}}
/* a point nothing touches moves with the middle of its topic */
 TO.forEach(function(t){var a=raw.subarray(t.p0,t.p1),b=0,i;for(i=0;i<a.length;i++)if(a[i]>1e8)b++;if(!b)return;var c=a.slice().sort(),m=b<a.length?c[(a.length-b)>>1]:-1;for(i=0;i<a.length;i++)if(a[i]>1e8)a[i]=m<0?.05+2*dist(t.p0+i,J.from):m});
 /* order of arrival, and the moment at which topic, area, app and everything are filled */
 var so=raw.slice().sort(),F=TO[T[J.from]],G=[[],[],[]];TO.forEach(function(t,x){var g=x==T[J.from]?0:t.area==F.area?1:t.app==F.app?2:3;if(g<3)for(var i=t.p0;i<t.p1;i++)G[g].push(raw[i])});
 var K=[0],R=[LEAVE];G.forEach(function(a,g){if(!a.length)return;a.sort(function(x,y){return x-y});var v=a[Math.min(a.length-1,a.length*.95|0)];if(v>K[K.length-1]+1e-5){K.push(v);R.push(AT[g])}});K.push(so[n-1]+1e-6);R.push(AT[3]);
 function rank(v){var a=0,b=n;while(a<b){var c=(a+b)>>1;so[c]<v?a=c+1:b=c}return a}var KR=K.map(rank);KR[0]=1;KR[KR.length-1]=n;
 var hi=K.map(function(v,g){return g==K.length-1?so[n*.985|0]:v});/* the last few come with the others */
 for(var i=0;i<n;i++){var v=raw[i],g=1;if(i==J.from){J.to[i]=0;continue}while(g<K.length-1&&v>K[g])g++;var a=(rank(v)-KR[g-1])/Math.max(1,KR[g]-KR[g-1]),b=(v-K[g-1])/Math.max(1e-6,hi[g]-K[g-1]);var u=Math.max(0,Math.min(1,.62*a+.38*Math.min(1,b)));J.to[i]=R[g-1]+(R[g]-R[g-1])*(g==K.length-1?Math.pow(u,.68):u)}
 J.done=true}
var J=null,delay2=null;/* the coming focus, worked out a little per picture while the visitor is far out */
function ease(x){x=x<0?0:x>1?1:x;return 1-Math.pow(1-x,3)*(1-2.1*x*(1-x))}
var bufs=[],ab=null;W={BEAT:BEAT,MOVE:MOVE,time:0,still:false,delay:delay,raw:raw,version:0,point:-1,focus:function(p){if(p==W.point)return W;if(J&&J.from==p){if(!J.done)run(J,0);var x=delay;W.delay=delay=delay2;delay2=x}else run(begin(p,delay),0);J=null;W.version++;W.point=p;return W},update:function(t){W.time=t;if(J&&!J.done)run(J,5);return W},
 /* the delays the next focus will have, as a buffer; null while they are being worked out (call it early) */
 ahead:function(gl,p,now){if(!J||J.from!=p){delay2=delay2||new Float32Array(n);J=begin(p,delay2);J.b=null}if(!J.done&&now)run(J,0);if(!J.done)return null;if(!J.b){J.b=ab=ab||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,J.b);gl.bufferData(gl.ARRAY_BUFFER,delay2,gl.STATIC_DRAW);J.b.delay=delay2}return J.b},
 /* the same functions for JavaScript */
 since:function(d){var x=W.time-d;return W.still?3.4: x-Math.floor(x/BEAT)*BEAT},beat:function(d){return W.still?1: Math.floor((W.time-d)/BEAT)},lit:function(d){var s=W.since(d);return Math.min(1,s/.09)*Math.exp(-Math.max(0,s-.09)/.42)},step:function(d){return ease(W.since(d)/MOVE)},
 /* wave.still=true: nothing moves by itself, every watch stands as it does between two answers (for reduced motion) */
 rest:3.55,
 buffer:function(gl){var b=bufs.filter(function(x){return x.gl==gl})[0];if(!b)bufs.push(b={gl:gl,b:gl.createBuffer(),v:-1});if(b.v!=W.version){b.v=W.version;gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.bufferData(gl.ARRAY_BUFFER,W.delay,gl.STATIC_DRAW)}return b.b},
 uniforms:function(gl,pr){pr._w=pr._w||gl.getUniformLocation(pr,'uW');gl.uniform4f(pr._w,W.time,BEAT,MOVE,W.still?1:0)},
 GLSL:'uniform highp vec4 uW;highp float wSince(highp float d){highp float x=uW.x-d;return uW.w>.5?3.4:x-floor(x/uW.y)*uW.y;}highp float wBeat(highp float d){return uW.w>.5?1.:floor((uW.x-d)/uW.y);}highp float wLit(highp float d){highp float s=wSince(d);return min(1.,s/.09)*exp(-max(0.,s-.09)/.42);}highp float wEase(highp float x){x=clamp(x,0.,1.);highp float y=1.-x;return 1.-y*y*y*(1.-2.1*x*y);}highp float wStep(highp float d){return wEase(wSince(d)/uW.z);}'};
return W}
if(typeof module!='undefined')module.exports=Wave;
