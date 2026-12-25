/* Veil(gl,WORLD): what the page names stands in full ink, what lies around it steps back. The lit part grows with the zoom: the topic, its exam area, its app, then everything.
   set(i) = the question in the middle; draw(view) after the tissue and the dials. The shape of each part comes from its own questions (nearest question at every place), worked out in slices of a few milliseconds.
   Outside the stroke itself nothing is left standing while one looks at a part of it: the ends of the borders do not stick out. */
function Veil(gl,W){
var N=192,P=W.P,T=W.T,TO=W.topics,n=W.N,C=.0062,x0=-1.35,G=Math.ceil(2.7/C),head=new Int32Array(G*G+1),ord=new Int32Array(n),cell=new Int32Array(n),i;
for(i=0;i<n;i++){cell[i]=((P[2*i+1]-x0)/C|0)*G+((P[2*i]-x0)/C|0);head[cell[i]+1]++}for(i=0;i<G*G;i++)head[i+1]+=head[i];var fl=head.slice();for(i=0;i<n;i++)ord[fl[cell[i]]++]=i;
function near(x,y){var a=(x-x0)/C|0,b=(y-x0)/C|0,q=-1,d=1e9;for(var v=b-1;v<=b+1;v++)for(var u=a-1;u<=a+1;u++){if(u<0||v<0||u>=G||v>=G)continue;var c=v*G+u;for(var e=head[c];e<head[c+1];e++){var p=ord[e],X=P[2*p]-x,Y=P[2*p+1]-y,k=X*X+Y*Y;if(k<d){d=k;q=p}}}ND=Math.sqrt(d);return q}var ND=0;
var VS='#version 300 es\nout vec2 p;void main(){p=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;gl_Position=vec4(p,0.,1.);}',
FS='#version 300 es\nprecision highp float;in vec2 p;uniform vec4 V,b0,b1,b2;uniform float asp,on,cut;uniform vec3 k;uniform sampler2D t0,t1,t2,t3;out vec4 f;'+
'float at(sampler2D t,vec4 b,vec2 w){vec2 u=(w-b.xy)/b.zw*.5+.5;vec2 e=smoothstep(vec2(0.),vec2(.02),u)*smoothstep(vec2(0.),vec2(.02),1.-u);return texture(t,u).r*e.x*e.y;}'+
'float far(vec2 w){return(1.-texture(t3,w/2.7+.5).r)*.008;}'+
'void main(){vec2 d=vec2(p.x*asp,p.y)*V.z;float c=cos(V.w),s=sin(V.w);vec2 w=V.xy+vec2(c*d.x-s*d.y,s*d.x+c*d.y);'+
'float m=at(t0,b0,w)*k.x+at(t1,b1,w)*k.y+at(t2,b2,w)*k.z,g=far(w),o=0.,l=smoothstep(.25,.75,m);if(cut>0.&&g>.0019){for(int i=0;i<10;i++){float q=float(i)*.62831853;o=max(o,far(w+.003*vec2(cos(q),sin(q))));}}'+/* open paper is near, not only a gap between two questions */
'f=vec4(0.,0.,0.,1.-(1.-on*(1.-l))*(1.-cut*max(smoothstep(.0034,.0046,g),smoothstep(.0020,.0025,g)*smoothstep(.0035,.0043,o))));}';
function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log('veil',gl.getShaderInfoLog(x));return x}
var pr=gl.createProgram();gl.attachShader(pr,sh(35633,VS));gl.attachShader(pr,sh(35632,FS));gl.linkProgram(pr);var U={};['V','b0','b1','b2','asp','on','cut','k','t0','t1','t2','t3'].forEach(function(x){U[x]=gl.getUniformLocation(pr,x)});
var va=gl.createVertexArray(),tx=[0,1,2].map(function(){var t=gl.createTexture();gl.bindTexture(3553,t);gl.texStorage2D(3553,1,gl.R8,N,N);[10240,10241].forEach(function(p){gl.texParameteri(3553,p,9729)});[10242,10243].forEach(function(p){gl.texParameteri(3553,p,33071)});return t}),bx=[[0,0,1,1],[0,0,1,1],[0,0,1,1]],foc=-1,job=null,ready=false;
/* how far every place is from the nearest question of all, once, on the graphics card: outside the stroke nothing is left standing */
var edge=(function(){var S=Math.min(2048,gl.getParameter(3379)),t=gl.createTexture(),fb=gl.createFramebuffer(),b=gl.createBuffer(),a=gl.createVertexArray(),q=gl.createProgram(),D=.008;
 gl.attachShader(q,sh(35633,'#version 300 es\nlayout(location=0)in vec2 a;void main(){gl_Position=vec4(a/1.35,0.,1.);gl_PointSize='+(2*D/2.7*S).toFixed(3)+';}'));gl.attachShader(q,sh(35632,'#version 300 es\nprecision highp float;out vec4 f;void main(){f=vec4(max(0.,1.-2.*length(gl_PointCoord-.5)),0.,0.,1.);}'));gl.linkProgram(q);
 var vp=gl.getParameter(2978),of=gl.getParameter(36006),bl=gl.isEnabled(3042);gl.bindTexture(3553,t);gl.texStorage2D(3553,1,gl.R8,S,S);[10240,10241].forEach(function(p){gl.texParameteri(3553,p,9729)});[10242,10243].forEach(function(p){gl.texParameteri(3553,p,33071)});
 gl.bindFramebuffer(36160,fb);gl.framebufferTexture2D(36160,36064,3553,t,0);gl.viewport(0,0,S,S);gl.clearColor(0,0,0,0);gl.clear(16384);gl.useProgram(q);gl.bindVertexArray(a);gl.bindBuffer(34962,b);gl.bufferData(34962,P,35044);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);gl.enable(3042);gl.blendEquation(gl.MAX);gl.blendFunc(1,1);gl.drawArrays(0,0,n);gl.blendEquation(32774);
 gl.bindVertexArray(null);gl.bindFramebuffer(36160,of);gl.viewport(vp[0],vp[1],vp[2],vp[3]);if(!bl)gl.disable(3042);gl.blendFunc(1,771);gl.deleteBuffer(b);gl.deleteVertexArray(a);gl.deleteFramebuffer(fb);gl.deleteProgram(q);return t})();
/* three shapes, row by row */
function*make(q){var t=T[q],A=TO[t].area,B=TO[t].app,I=[function(z){return z==t},function(z){return TO[z].area==A},function(z){return TO[z].app==B}],l,i,x,y;
 for(l=0;l<3;l++){var a=9,b=9,c=-9,d=-9;TO.forEach(function(o,z){if(I[l](z))for(var i=o.p0;i<o.p1;i++){a=Math.min(a,P[2*i]);c=Math.max(c,P[2*i]);b=Math.min(b,P[2*i+1]);d=Math.max(d,P[2*i+1])}});var g=[(a+c)/2,(b+d)/2,(c-a)/2*1.06+.012,(d-b)/2*1.06+.012],M=new Uint8Array(N*N);yield;
  for(y=0;y<N;y++){for(x=0;x<N;x++){var X=g[0]+((x+.5)/N*2-1)*g[2],Y=g[1]+((y+.5)/N*2-1)*g[3],p=near(X,Y);M[y*N+x]=p>=0&&ND<.005&&I[l](T[p])?255:0}yield}
  gl.activeTexture(33984);gl.bindTexture(3553,tx[l]);gl.pixelStorei(3317,1);gl.texSubImage2D(3553,0,0,0,N,N,gl.RED,5121,M);gl.pixelStorei(3317,4);bx[l]=g;yield}}
function run(ms){var t=performance.now();while(job&&performance.now()-t<ms)if(job.next().done){job=null;ready=true}}
function ss(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
return{set:function(q){if(q==foc)return;foc=q;ready=false;job=make(q)},draw:function(v){var Z=v.Z;if(job)run(Z>.35?1e9:4);if(!ready||Z<.3||Z>3.75)return;var u=ss(1.08,1.92,Z),w=ss(2.08,2.92,Z),on=Veil.DIM*ss(.42,.98,Z)*(1-ss(3.05,3.7,Z)),cut=ss(.6,1,Z)*(1-ss(3.05,3.5,Z));
 gl.useProgram(pr);gl.bindVertexArray(va);gl.enable(3042);gl.blendFunc(0,771);gl.uniform4f(U.V,v.x,v.y,v.h,v.roll||0);gl.uniform1f(U.asp,v.W/v.H);gl.uniform1f(U.on,on);gl.uniform1f(U.cut,cut);gl.uniform3f(U.k,1-u,u*(1-w),w);
 for(var l=0;l<3;l++){gl.activeTexture(33984+l);gl.bindTexture(3553,tx[l]);gl.uniform1i(U['t'+l],l);gl.uniform4f(U['b'+l],bx[l][0],bx[l][1],bx[l][2],bx[l][3])}gl.activeTexture(33987);gl.bindTexture(3553,edge);gl.uniform1i(U.t3,3);gl.drawArrays(5,0,4);gl.activeTexture(33984);gl.blendFunc(1,771);gl.bindVertexArray(null)}}}
Veil.DIM=.66;
