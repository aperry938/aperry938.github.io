/* The living circle: fine strands, each with its own rhythm (Kuramoto phase model), drawn as one open brush stroke. */
function Ring(cv,o){
  var gl=cv.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:!!o.still});if(!gl)return null;
  var small=Math.min(cv.clientWidth,cv.clientHeight)<460,N=Math.round(o.n*(small?.62:1)),M=small?240:380,seed=o.seed||7;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}function gauss(){return Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.28318*rnd())}
  var vs='#version 300 es\nprecision highp float;in vec4 a;in vec2 p;uniform vec2 px;uniform float draw,M;uniform vec2 mean;uniform vec4 shape;uniform vec3 c0,c1;out vec4 col;out float side;out float wd;\n'+
  'float h(float n){return fract(sin(n)*43758.5453);}float ns(float x,float k){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i+k*17.31),h(i+1.+k*17.31),f);}\n'+
  'vec2 at(float s,out float th){th=-2.2+s*6.28318*.945;float ph=p.x,k=shape.y;float press=smoothstep(0.,.05,s)*(1.-.45*smoothstep(.55,1.,s))*(.82+.25*sin(th*1.+.6));'+
  'float tw=mix(1.,cos(k*th+ph+1.5708),shape.w);float r=1.+shape.x*(sin(k*th+ph)-.72*(mean.y*cos(k*th)+mean.x*sin(k*th))+.16*sin((k+1.)*th-ph*1.6+1.))+a.x*shape.z*press*tw+.010*(ns(s*9.,a.y*91.)-.5);r+=.018*sin(th*2.+1.);return r*vec2(cos(th),sin(th));}\n'+
  'void main(){int id=gl_VertexID;float i=float(id/2),sd=float(id%2)*2.-1.;float end=.9+.1*h(a.y*7.7)-.05*abs(a.x);float s=min(i/M,1.)*end;float t1,t2;vec2 q=at(s,t1),q2=at(s+.002,t2);vec2 d=normalize(q2-q),n=vec2(-d.y,d.x);'+
  'float w=a.z*(.55+.9*ns(s*14.,a.y*57.));float dry=ns(s*16.+a.x*1.5,a.y*133.)*.6+ns(s*120.,a.y*71.)*.4;float run=smoothstep(.12,.95,s);float al=a.w*mix(1.,smoothstep(.34,.70,dry),.45+.53*run)*(1.-.35*run)*(1.-smoothstep(.93,1.,i/M))*smoothstep(0.,.015,s);'+
  'al*=1.-smoothstep(draw-.03,draw,s);wd=w*.5+.75;side=sd*wd;vec2 pos=q*.70+n*sd*wd*px*2.;gl_Position=vec4(pos*vec2(1.,-1.),0,1);col=vec4(mix(c0,c1,p.y),al);}';
  var fs='#version 300 es\nprecision highp float;in vec4 col;in float side;in float wd;out vec4 f;void main(){float e=1.-smoothstep(wd-1.1,wd,abs(side));float al=col.a*e;f=vec4(col.rgb*al,al);}';
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log('shader',gl.getShaderInfoLog(x));return x}
  var P=gl.createProgram();gl.attachShader(P,sh(35633,vs));gl.attachShader(P,sh(35632,fs));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return null;gl.useProgram(P);
  var A=new Float32Array(N*4),ph=new Float32Array(N*2),w=new Float32Array(N),fam=new Uint8Array(N);
  for(var i=0;i<N;i++){var u=Math.max(-1,Math.min(1,gauss()*.46));fam[i]=rnd()<o.green?1:0;A[i*4]=u;A[i*4+1]=rnd();var heavy=rnd()<.10;A[i*4+2]=heavy?o.w*2.3:o.w*(.45+rnd());A[i*4+3]=(heavy?.62:.20+.42*rnd())*o.ink;w[i]=(fam[i]?o.w1:o.w0)+o.spread*gauss();ph[i*2]=(fam[i]?o.lag:0)+gauss()*o.start;ph[i*2+1]=fam[i]}
  function buf(n,d,z){var b=gl.createBuffer(),l=gl.getAttribLocation(P,n);gl.bindBuffer(34962,b);gl.bufferData(34962,d,z?35048:35044);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n=='a'?4:2,5126,false,0,0);gl.vertexAttribDivisor(l,1);return b}
  buf('a',A);var pb=buf('p',ph,1);function U(n){return gl.getUniformLocation(P,n)}
  gl.uniform1f(U('M'),M);gl.uniform4f(U('shape'),o.amp,o.k,o.width,o.twist);gl.uniform3fv(U('c0'),o.c0.map(function(v){return v/255}));gl.uniform3fv(U('c1'),o.c1.map(function(v){return v/255}));gl.enable(3042);gl.blendFunc(1,771);
  var T=0;function step(dt){T+=dt;var c=[0,0],s=[0,0],n=[1e-6,1e-6];for(var i=0;i<N;i++){var g=fam[i],x=ph[i*2];c[g]+=Math.cos(x);s[g]+=Math.sin(x);n[g]++}
    var cyc=.5-.5*Math.cos(6.28318*(T/o.period+(o.shift||0))),Ki=o.kin[0]+(o.kin[1]-o.kin[0])*cyc,Kx=o.kx[0]+(o.kx[1]-o.kx[0])*cyc;
    for(i=0;i<N;i++){g=fam[i];var h=1-g;x=ph[i*2];var cx=Math.cos(x),sx=Math.sin(x);ph[i*2]=x+dt*(w[i]+Ki*(s[g]*cx-c[g]*sx)/n[g]+Kx*(s[h]*cx-c[h]*sx)/n[h])}}
  var dr=1.1;function render(){var d=Math.min(devicePixelRatio||1,2),W=Math.round(cv.clientWidth*d),H=Math.round(cv.clientHeight*d);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);gl.uniform2f(U('px'),d/W,d/H);gl.uniform1f(U('draw'),dr);var mc=0,ms=0;for(var q=0;q<N;q++){mc+=Math.cos(ph[q*2]);ms+=Math.sin(ph[q*2])}gl.uniform2f(U('mean'),mc/N,ms/N);gl.bindBuffer(34962,pb);gl.bufferSubData(34962,0,ph);gl.clearColor(0,0,0,0);gl.clear(16384);gl.drawArraysInstanced(5,0,(M+1)*2,N)}
  function run(t){for(var k=0;k<t*30;k++)step(1/30)}
  if(o.still!=null&&o.still!==false){run(o.still);render();return{render:render}}
  run(o.from||0);var last=0,t0=0,on=true,raf,slow=0,skip=false;function f(n){raf=requestAnimationFrame(f);if(!on||document.hidden){last=n;return}if(!t0)t0=n;if(slow>40){skip=!skip;if(skip)return}else if(last&&n-last>24&&n-last<200)slow++;var dt=Math.min((n-last)/1000,.05);last=n;if(o.drawFn)dr=o.drawFn();else{var u=Math.min((n-t0)/3200,1);dr=1.1*(1-Math.pow(1-u,2.2));}step(dt);render()}
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){on=e[0].isIntersecting}).observe(cv);raf=requestAnimationFrame(f);return{render:render}}
var INK=[24,31,27],PINE=[52,98,72];
var RINGS={
 a:{n:620,green:.26,w:.95,ink:.44,amp:.020,k:2,width:.150,twist:.12,w0:.16,w1:.22,spread:.10,lag:.4,start:.5,kin:[.05,.9],kx:[.02,.5],period:36,c0:INK,c1:PINE,seed:11},
 b:{n:640,green:.5,w:.85,ink:.42,amp:.074,k:2,width:.150,twist:.62,w0:.13,w1:.30,spread:.10,lag:2.9,start:.42,kin:[.22,1.0],kx:[0,.6],period:44,c0:INK,c1:PINE,seed:23},
 c:{n:520,green:.42,w:.65,ink:.36,amp:.070,k:2,width:.22,twist:.50,w0:.10,w1:.20,spread:.20,lag:2.2,start:.9,kin:[.05,.75],kx:[0,.45],period:40,c0:INK,c1:PINE,seed:5}};
