/* Dial(gl,WORLD): every question is a watch, every study material an open circle. One drawing at four levels of detail (0 grain, 1 a cell with its kernel, 2 a small watch, 3 the whole movement), each its own program; only the topics in view are drawn.
   radius 1 = the 30-day ring. core, hand (the answer), needles with stops (the reasons against the wrong answers), collar of six (depth), five day rings, one runner; top = today. */
function Dial(gl,N){
var n=N.P.length/2,R=N.R||.0013,i,k,CY=[],days=[1,1,3,7,14,30],seq=[0,1,2,3,1,2,3,4,2,3,4,5,3,4,5,3],led=[1,2,3,1,2,3,4,2,3,4,5,3],foc=-1,fday=0;
seq.forEach(function(r,x){for(k=0;k<days[r];k++)CY.push(r*32+k)});var ND=CY.length;
/* LV = level of detail; lo..hi = the sizes (radius in pixels) this program draws */
var VS=`precision highp float;precision highp int;layout(location=0)in vec2 a;layout(location=1)in float kd;layout(location=2)in float dl;layout(location=3)in float rk;layout(location=4)in float R;layout(location=5)in float ik;
uniform vec4 V;uniform vec2 S,zk,rg;uniform float upx;uniform int F,I0,sk;WAVE
vec2 toClip(vec2 w){vec2 d=w-V.xy;float c=cos(V.w),s=sin(V.w);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);return d/V.z/vec2(S.x/S.y,1.);}
flat out float pu;
#if LV==0
flat out vec3 sp;/* a grain is one point: its reach and which way is up */
#else
out vec2 p;
#endif
flat out vec4 id,lv;flat out vec3 mv;flat out vec2 fo;/* fo: 1 = the one that leads, how much ink lies here */
#if LV>0
flat out vec4 run,rt,hnd;
const int CY[${ND}]=int[${ND}](${CY.join(',')});const int SQ[12]=int[12](${led.join(',')});const float DY[6]=float[6](${days.map(function(x){return x+'.'}).join(',')});const float RR[6]=float[6](.535,.59,.675,.77,.88,1.);
#endif
INKAT
float rnd(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}float sm(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
/* a hand that strikes: quick, a little too far, back */
float strike(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);float y=1.-x;return 1.-y*y*(1.+2.*x)+.55*x*x*y*sin(3.14159*x);}
void main(){
#if LV==0
 int I=gl_VertexID;gl_PointSize=1.;
#else
 int I=gl_InstanceID+I0;
#endif
 pu=upx/R;float px=1./pu;gl_Position=vec4(3.,3.,3.,1.);if(px<rg.x||px>=rg.y||I==sk)return;
 vec2 at=a;fo=vec2(I==F?1.:0.,1.);vec2 m=toClip(a);float lim=1.+(1.2*R+3.*upx)*1.5/V.z;if(zk.y<=0.&&(abs(m.x)>lim||abs(m.y)>lim))return;if(zk.x>3.)PLACE
 if(fo.y<=0.)return;
 float i=float(I),s1=rnd(i),s2=rnd(i+.37),dL=I==F?0.:dl,bt=wBeat(dL),s=wSince(dL),M=uW.z,B=uW.y,lit=I==F?step(1.4,s)*min(1.,(s-1.4)/.12)*exp(-max(0.,s-1.52)/.42)*(uW.w>.5?0.:1.):wLit(dL);
 id=vec4(kd,s1,s2,rk);mv=vec3(lit,s,0.);lv=vec4(smoothstep(5.,13.,px),smoothstep(45.,130.,px),smoothstep(110.,240.,px),px);float ext;bool mat=kd>9.5;
#if LV==0
 if(mat)ext=.88+1.2*pu;else{float fr=1.-smoothstep(2.,7.,px),k=mix(.62,.40,smoothstep(1.5,6.,px))*(.86+.28*s2)*(1.+lit*mix(.35,.85,fr));ext=max(k,pu*mix(.62,1.05,lit*fr))+.75*pu;mv.z=ext-.75*pu;if(px>2.)ext=max(ext,1.01+.045*lit+.6*pu);}
#else
 /* every other watch: the wave carries it one day on (one notch of its ring); if that brings it back to today, the hand answers and the runner changes its ring */
 int d=int(mod(floor(s1*${ND}.)+bt,${ND}.)),q=(d+${ND-1})%${ND},c=CY[d],o=CY[q],r1=c/32,r0=o/32;float P=DY[r0],k0=float(o%32),due=r1!=r0||c%32==0?1.:0.,wr=r1<r0?1.:0.;
 float e=sm(0.,M*.55,s),hp=sm(M*.62,M*1.12,s),an=(k0+e)/P,rad=mix(RR[r0],RR[r1],hp*due),hs=due*(wr>.5?.25:.09)*sm(M*.30,M*.55,s)*(1.-strike(M*.62,M*1.05,s)),hit=wr*due*step(M*.5,s)*exp(-max(0.,s-M*.55)*3.),co=due>.5?s-M*.55:-1.;
 /* the one that leads, seconds of its beat: the answer falls (0), the collar answers (.1 to .9), the runner steps one ring out or two in (.35 to 1) and the impulse leaves (1.5);
    still for a moment; its runner goes once round its ring back to today and turns the toothed wheel (2 to 3.4); the hand lifts (4.1) and strikes (4.5).
    A right answer: the hand turns green and the runner steps one ring out. A wrong one: the hand falls on a short arm, and the runner goes two rings in */
 if(I==F){int b=int(mod(bt,12.));r0=SQ[(b+11)%12];r1=SQ[b];int r2=SQ[(b+1)%12];wr=r1<r0?1.:0.;float wn=r2<r1?1.:0.;due=1.;
  rad=mix(RR[r0],RR[r1],sm(.35,1.,s));an=sm(2.,3.4,s);an=s<2.?0.:min(an,.99999);
  float up=B-.4;hs=wr*.25*(1.-strike(.55,1.,s));if(s>up)hs=wn>.5?.25*strike(up+.05,B,s):.06*sm(up,up+.2,s)*(1.-strike(up+.2,B,s));hit=wr*exp(-s*3.);co=s;}
 an=an>=.99999?0.:an;float th=(floor(s2*4.)*.25+(rnd(i+.71)-.5)*.10)*6.2831853,tk=th+hs*6.2831853,rr=clamp(max(mix(.062,.029,lv.y),2.1*pu)*(1.+.35*lit),0.,.15);
 run=vec4(an,rad,sin(an*6.2831853)*rad,cos(an*6.2831853)*rad);rt=vec4(cos(th),sin(th),cos(tk),sin(tk));hnd=vec4(rr,I==F&&uW.w<.5?(1.-wr)*min(1.,s/.07)*exp(-max(0.,s-.25)/.45):0.,hit,co);
#if LV==3
 ext=1.075+1.5*pu;
#else
 ext=mat?.88+1.2*pu:max(1.+.95*max(.03,1.5*pu)*(1.+1.1*lit)+.6*pu,rad+rr+pu);if(!mat&&px<13.)ext=max(ext,1.05+.6*pu);
#endif
 /* eight corners: a circle wastes less than a square */
 int e8=gl_VertexID;e8=e8==0?0:(e8%2==1?(e8+1)/2:8-e8/2);float o8=(float(e8)+.5)*.78539816;vec2 c2=vec2(cos(o8),sin(o8))*1.0823922;
#endif
#if LV==0
 vec2 up=normalize(a);float cr=cos(V.w),sr=sin(V.w);sp=vec3(cr*up.x+sr*up.y,-sr*up.x+cr*up.y,ext);gl_PointSize=2.*ext*px;gl_Position=vec4(zk.y>0.?toClip(at):m,0.,1.);
#else
 p=c2*ext;vec2 up=normalize(a),rx=vec2(up.y,-up.x);gl_Position=vec4(toClip(at+(rx*p.x+up*p.y)*R),0.,1.);
#endif
}`;
var FS=`precision highp float;precision highp int;flat in float pu;
#if LV==0
flat in vec3 sp;
#else
in vec2 p;
#endif
flat in vec4 id,lv;flat in vec3 mv;flat in vec2 fo;uniform vec2 al;out vec4 f;
#if LV>0
flat in vec4 run,rt,hnd;
#endif
const vec3 INK=vec3(.094,.122,.106),PINE=vec3(.204,.384,.282),PAP=vec3(.945,.949,.925);const float T2=6.2831853;vec4 o=vec4(0.);
void put(vec3 c,float a){a=clamp(a,0.,1.);o=vec4(c*a,a)+o*(1.-a);}
#if LV==3
uniform highp sampler2D NT;/* a square of random numbers that repeats: smooth noise for one look-up */
float nz(vec2 v){vec2 i=floor(v),g=v-i;return textureLod(NT,(i+g*g*(3.-2.*g)+.5)/256.,0.).r;}
#else
float nz(vec2 v){return .5;}
#endif
float ln(float d,float w){float e=max(w,pu);return(1.-smoothstep(e*.5-pu*.5,e*.5+pu*.5,abs(d)))*min(1.,w/pu);}
float dk(float d){return 1.-smoothstep(-pu*.6,pu*.6,d);}/* inside where d<0 */
float seg(vec2 q,vec2 a,vec2 b,float w0,float w1){vec2 v=b-a;float t=clamp(dot(q-a,v)/dot(v,v),0.,1.),w=mix(w0,w1,t),e=max(w,pu);return(1.-smoothstep(e*.5-pu*.5,e*.5+pu*.5,length(q-a-v*t)))*min(1.,w/pu);}
vec2 rot(vec2 v,vec2 k){return vec2(k.x*v.x-k.y*v.y,k.y*v.x+k.x*v.y);}/* turned clockwise, seen from the hand */
float ticks(float a,float n,float r,float r0,float r1,float w){float d=(fract(a*n+.5)-.5)/n*T2*r;return ln(d,w)*smoothstep(r0-pu,r0+pu*.3,r)*(1.-smoothstep(r1-pu*.3,r1+pu,r));}
void main(){
#if LV==0
 vec2 pc=(gl_PointCoord*2.-1.)*vec2(sp.z,-sp.z),p=vec2(pc.x*sp.y-pc.y*sp.x,dot(pc,sp.xy));
#endif
#if LV==3
 float px=lv.w,see=1.,near=lv.y,close=lv.z;
#elif LV==2
 const float see=1.,near=0.,close=0.;float px=lv.w;
#else
 const float near=0.,close=0.;float px=lv.w,see=lv.x;
#endif
 float kd=id.x,lit=mv.x,sd=id.y*91.,r=length(p);
#if LV>0
 if(r>1.075+1.5*pu)discard;
#endif
 if(kd>9.5){/* a study material: an open circle, inside it what it is made of */
  if(r>.88+1.2*pu)discard;float a=fract(atan(p.x,p.y)/T2+1.),gone=1.-smoothstep(3.2,9.,px);
#if LV==3
  float gr=mix(1.,.80+.32*nz(p*150.+sd),close)*mix(1.,.86+.2*nz(p*37.+sd),near),pr=mix(1.,.55+.9*nz(vec2(a*9.,r*7.+sd)),near);
#else
  const float gr=1.,pr=1.;
#endif
  float g=fract(a+id.z),op=smoothstep(.0,.02,g)*(1.-smoothstep(.86,.90,g)),w=.075*(.55+.75*smoothstep(0.,.25,g)*(1.-.75*g)),dry=1.;
#if LV==3
  if(r>.7)dry=mix(1.,smoothstep(.532*g*g-.12,.532*g*g+.12,nz(vec2(g*9.,(r-.8)*170.+sd))),near);
#endif
#if LV>0
  put(mix(PAP,PINE,lit*mix(mix(.46,.24,smoothstep(9.,24.,px)),.032,near)),see*dk(r-.8));
  if(px>9.&&r<.67+pu){vec2 u=rot(p,vec2(cos((id.y*.12-.06)*T2),sin((id.y*.12-.06)*T2)));float vis=smoothstep(9.,22.,px),L=0.,m=kd-10.,c=dk(r-.66);/* 10 text in lines, 11 a table, 12 a picture in layers, 13 a card */
   if(m<.5){float pt=close>.5?.058:.115,y=u.y/pt,l=floor(y),x=u.x+.62;float wd=nz(vec2(x*mix(16.,30.,close)+l*31.,l*7.7+sd));L=ln((y-l-.5)*pt+close*(nz(vec2(x*150.,l+sd))-.5)*.013,mix(.022,.0085,close))*mix(1.,smoothstep(.30,.36,wd),smoothstep(30.,70.,px)*float(LV==3))*c;}
   else if(m<1.5){float cx=abs(fract(u.x/.26+.5)-.5)*.26,cy=abs(fract(u.y/.19+.5)-.5)*.19;L=max(ln(cx,.014),ln(cy,.011))*c;if(near>0.)L+=near*.5*ln(abs(fract(u.y/.19)-.5)*.19,.02)*step(.45,nz(vec2(u.x*40.,floor(u.y/.19)+sd)))*c*step(.03,cx);}
   else if(m<2.5){float an=atan(u.y,u.x)*3.+sd;for(int j=1;j<5;j++){float jr=float(j)*.14;L=max(L,ln(length(u-vec2(.03,-.02)*float(j))-jr*(1.+.10*sin(an+float(j))),.016*pr));}L*=c;}
   else{vec2 b=abs(u)-vec2(.40,.27);L=max(ln(max(b.x,b.y),.018),seg(u,vec2(-.27,.07),vec2(.24,.07),.016,.01));L=max(L,seg(u,vec2(-.27,-.07),vec2(.08,-.07),.016,.01))*c;}
   put(mix(INK,PINE,lit),L*vis*(.45+.4*lit)*gr);}
#endif
  float wm=max(w*mix(1.,1.6,gone),pu*1.05);put(mix(INK,PINE,.25+.75*lit),(1.-smoothstep(wm*.5-pu*.5,wm*.5+pu*.5,abs(r-.8+near*.02*(nz(vec2(g*14.,sd))-.5))))*mix(1.,op*dry,smoothstep(3.,9.,px))*gr*mix(.9,.62,gone));o*=al.x*fo.y;if(o.a<.004)discard;f=o;return;}
 bool tf=kd<.5;float dep=kd,tone=tf?.62:.74+.045*dep;
#if LV>0
 {float r0=r;
#if LV==3
 /* the hand that drew it: lines that lean a little, pressure that changes, ink that is not even */
 vec2 q=p+near*.0030*vec2(sin(p.y*2.1+sd)+.5*sin(p.x*3.3+sd*2.),sin(p.x*1.9+sd*3.)+.5*sin(p.y*2.9+sd))+close*.0004*vec2(sin(p.y*29.+sd),sin(p.x*31.+sd));r=length(q);
 float a=fract(atan(q.x,q.y)/T2+1.),pr=mix(1.,.55+.9*nz(vec2(a*9.,r*7.+sd)),near),gr=mix(1.,.86+.2*nz(p*37.+sd),near);if(close>0.)gr*=mix(1.,.80+.32*nz(p*150.+sd),close);
#else
 vec2 q=p;const float pr=1.,gr=1.;float a=r>.38?fract(atan(p.x,p.y)/T2+1.):0.;
#endif
 float bo=mix(1.75,1.,near);put(mix(PAP,PINE,lit*mix(mix(.46,.24,smoothstep(9.,24.,px)),.032,near)),see*dk(r-1.));
 if(r>.53){float hair=mix(.52,.74,near);vec3 C=mix(INK,PINE,.75*lit);
  /* day rings: as many long marks as days, the first with its hours; only the ring this place belongs to */
  vec4 J=r<.6325?vec4(.59,1.,24.,.75):r<.7225?vec4(.675,3.,24.,.45):r<.825?vec4(.77,7.,28.,.75):r<.94?vec4(.88,14.,56.,.45):vec4(1.,30.,120.,1.);
  float R0=J.x,on=1.-smoothstep(.0,.045,abs(run.y-R0)),w=(R0>.99?mix(max(.03,1.5*pu),.0105,near)*(1.+1.1*lit):.0052)*(1.+.9*on)*pr,L=ln(r-R0,w)*mix(J.w,1.,R0>.99?1.:smoothstep(16.,40.,px));
#if LV>1
  if(px>26.)L=max(L,ticks(a,J.y,r,R0-.034,R0+.004,.0062*pr)*smoothstep(26.,60.,px));
#endif
#if LV==3
  if(px>120.)L=max(L,.85*close*ticks(a,J.z,r,R0-.014,R0,.0024));
#endif
  put(C,L*hair*see*gr);
#if LV==3
  /* the leader: when its runner has landed, the impulse goes out over its own rings to the rim */
  if(fo.x>.5){float wv=(mv.y-1.0)/.5;if(wv>0.&&wv<1.2){float at=mix(run.y,1.,wv),b=exp(-pow((r-at)/.055,2.))*dk(r-1.),y=abs(fract(a*240.)-.5)/240.*T2*r;put(PINE,b*max(L,close*.8*(1.-smoothstep(pu*.4,pu*1.3,y-.0022*b))));}}
#endif
  if(near<1.)put(mix(INK,PINE,lit),(1.-near)*see*ln(r-1.,max(.032,1.35*pu)*(1.+1.2*lit))*.62);}
#if LV==3
 /* the line of today, at the top */
 if(p.y>.52&&abs(p.x)<.01+pu)put(INK,near*.55*ln(p.x+.004*(nz(vec2(p.y*30.,sd))-.5),.0036)*step(p.y,1.045)*gr);
 if(px>90.){float sh=.5-.5*cos((a-.86)*T2),lw=pu*1.25;
  /* a toothed wheel round the collar: the runner turns it, 20 teeth for one round of its ring */
  if(r>.49&&r<.54+pu&&close>0.){float ta=a*120.+run.x*20.,tt=abs(fract(ta)-.5)*2.,ed=.507+.022*smoothstep(.36,.64,tt),gd=max((r-ed)*mix(1.,.62,step(.36,tt)*step(tt,.64)),.4985-r);put(INK,close*dk(gd)*(.22+.72*sh)*gr);put(INK,close*(1.-smoothstep(pu*.4,pu*1.3,abs(gd)))*.8);put(PAP,close*.7*ln(r-.5035,.0022)*(1.-.6*sh));}
  /* engraving: light from upper left, two directions where it is dark */
  if(r>.2&&r<.40+pu){float e1=abs(fract((q.x+q.y*.55)*96.)-.5)/96./1.14,sd2=smoothstep(.24,.41,r+.035*nz(vec2(a*40.,sd)))*sh;put(INK,near*.52*(1.-smoothstep(lw*.3,lw,e1-.0019*sd2))*dk(r-.40)*smoothstep(.06,.4,sd2));if(sd2>.55){float e2=abs(fract((q.x*.5-q.y)*88.)-.5)/88./1.12;put(INK,close*.42*(1.-smoothstep(lw*.3,lw,e2-.0012*sd2))*dk(r-.40)*smoothstep(.55,.85,sd2));}}
  /* the days already gone, engraved between the ring and the one inside it */
  if(a<=run.x&&close>0.&&abs(r-run.y+.035)<.026+pu){float el=smoothstep(0.,max(run.x,.02),a),bd=dk(abs(r-run.y+.035)-.026),e3=abs(fract(a*360.)-.5)/360.*T2*r;put(PINE,close*.75*el*bd*(1.-smoothstep(lw*.3,lw,e3-.0016*el)));}}
#endif
 /* collar of six: the depth of thinking the question asks for */
 if(r>.36&&r<.54){if(!tf){float sx=a*6.,si=floor(sx),fx=sx-si,ga=mix(.085,.05,near);float d=max(abs(r-.45)-.037*mix(1.45,1.,near)*(.86+.28*nz(vec2(a*22.,sd))*near),(abs(fx-.5)-.5+ga)*.4712389);float full=step(si+.5,dep),kn=0.;if(hnd.w>=0.&&hnd.w<1.6){kn=full*exp(-pow((hnd.w-.12-.13*si)/.13,2.));d-=kn*.020;}
   float dry=1.,pool=1.;
#if LV==3
   if(full>0.){dry=mix(1.,smoothstep(fx*.62-.30,fx*.62-.02,nz(vec2(a*34.,r*190.+sd))),near);pool=mix(1.,.80+.35*smoothstep(-.03,.0,d)+.2*nz(q*24.+sd),near);}
#endif
   if(full>0.)put(mix(PINE,INK,(near>0.?.10*nz(q*9.+sd)*near:0.)+.55*kn),dk(d)*dry*pool*gr*mix(.92,1.,near));else put(INK,ln(d+.004,.0065*pr*bo)*.62*see);}
  else{put(INK,ln(r-.45,.016*pr*bo)*.8*see*gr);
#if LV==3
   if(px>60.)put(INK,near*.5*ticks(a,2.,r,.41,.49,.012));
#endif
  }}
 /* needles: each wrong answer, held by its stop, with the written reason beside it. Only the needle of this quarter */
 if(r<.43){vec2 v=rot(p,rt.xy);int j=0;if(abs(v.y)<abs(v.x)){if(v.x>0.){v=vec2(-v.y,v.x);j=1;}else{v=vec2(v.y,-v.x);j=3;}}else if(v.y<0.){v=-v;j=2;}
  if(j==2||j>0&&!tf){float hit=j==1?hnd.z:0.;if(hit>0.)v.x+=hit*.012*sin(hnd.w*55.)*exp(-max(hnd.w,0.)*5.);
   put(INK,seg(v,vec2(0.,.075),vec2(0.,.292),.007*bo,.0135*bo)*see*.9*gr);put(INK,seg(v,vec2(-.052,.300),vec2(.052,.300+.006*sin(sd)),(.020+.022*hit)*bo,(.012+.022*hit)*bo)*see*gr);
#if LV==3
   if(px>120.&&v.y>.29&&r>.31&&r<.395){float l=clamp(floor((r-.31825)/.0235),0.,2.),rl=.330+l*.0235,x=atan(v.x,v.y)*rl,ww=.115-.022*l*fract(sd*7.31+float(j)*.37);if(abs(x)<ww+pu){float wd=nz(vec2(x*95.+l*17.+sd,float(j)*9.+l));put(INK,close*.72*ln(length(v)-rl-.0055*(nz(vec2(x*330.,sd+l))-.5),.0052)*smoothstep(.34,.40,wd)*dk(abs(x)-ww));}}
#endif
  }
  /* the hand: the answer. a leaf of ink, wet at the root, dry at the point */
  v=rot(p,rt.zw);if(abs(v.x)<.075+1.2*pu&&v.y>-.13-pu){float y=clamp((v.y+.115)/.505,0.,1.),w=.0085+.030*pow(sin(3.14159*pow(y,.62)),2.)*(1.-.35*y);w=max(w*mix(1.5,1.,near),pu*1.1*sqrt(max(0.,1.-y*y*.8)));float d=max(abs(v.x+near*.004*(nz(vec2(y*13.,sd))-.5))-w,max(-.115-v.y,v.y-.392)),dry=1.;
#if LV==3
   dry=mix(1.,smoothstep(y*.75-.42,y*.75-.12,nz(vec2(v.x*260.,v.y*7.+sd))),near);
#endif
   put(mix(INK,PINE*1.12,hnd.y),dk(d)*max(dry,hnd.y)*gr*see);}
  put(INK,dk(r-.062*mix(1.45,1.,near)));
#if LV==3
  if(near>0.&&r0<.04+pu){put(PAP,near*.92*dk(r0-.030));put(INK,near*dk(r0-.017));put(PAP,close*.85*dk(length(p+vec2(.006,-.007))-.004));}
#endif
 }
 /* the runner: days gone since the last answer, from today round to today */
 if(abs(r-run.y)<hnd.x*1.5+.04+pu){float ra=run.x;if(a<=ra){float w=mix(max(.045,1.6*pu),.020,near),fr=a/max(ra,.0001),ed=1.;
#if LV==3
   if(close>0.)ed=mix(1.,smoothstep(.62-fr*1.1,.9-fr*1.1,nz(vec2(a*60.,(r-run.y)*260.+sd))),close);
#endif
   put(PINE,ln(r-run.y,w*(.35+.75*fr)*pr)*ed*see*.95*gr);}
  float dh=length(q-run.zw)-hnd.x;if(near>0.)put(PAP,near*dk(dh-hnd.x*.5));put(PINE,dk(dh)*see*gr);}
 r=r0;}
#endif
#if LV<2
 /* far away: a cell with a kernel, then a grain of ink; as the wave passes the grain swells and turns green: far away this is the breath */
 {float g=1.-see,fr=1.-smoothstep(2.,7.,px);
#if LV==0
  float e=mv.z,k=min(e,mix(.62,.40,smoothstep(1.5,6.,px))*(.86+.28*id.z)*(1.+lit*mix(.35,.85,fr)));
#else
  float k=mix(.62,.40,smoothstep(1.5,6.,px))*(.86+.28*id.z)*(1.+lit*mix(.35,.85,fr)),e=max(k,pu*mix(.62,1.05,lit*fr));
#endif
  float al2=min(1.,k*k/(e*e))*tone*(.72+.45*id.w/255.);al2=mix(al2,.96,lit*fr);vec3 C=mix(INK,mix(PINE,PAP,.13*fr),min(1.,lit*1.7));put(C,g*al2*(1.-smoothstep(e-pu*.7,e+pu*.7,r)));if(px>2.)put(C,g*.42*tone*smoothstep(2.,4.5,px)*ln(r-.96,.09*(1.+lit)));}
#endif
 float iv=mix(fo.y,max(fo.y,.75*step(.02,fo.y)),.7*lit*(1.-smoothstep(2.,4.,px)));
 if(al.y<1.)o*=1.-smoothstep(al.y*1.22-.14,al.y*1.22,r);o*=al.x*iv;if(o.a<.004)discard;f=o;}`;
/* the leader's real links, only in the closest view, where the tissue has not begun: a ribbon from its rim to the rim of a study material; the impulse runs along it */
var SV=`#version 300 es
precision highp float;uniform vec4 V;uniform vec2 S,c0;uniform float R,upx;uniform vec4 lk[4];WAVE
vec2 toClip(vec2 w){vec2 d=w-V.xy;float c=cos(V.w),s=sin(V.w);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);return d/V.z/vec2(S.x/S.y,1.);}
out vec3 g;flat out vec4 h;void main(){vec4 l=lk[gl_InstanceID];float D=length(l.xy);if(D<1.){gl_Position=vec4(3.,3.,3.,1.);return;}vec2 d=l.xy/D,e=vec2(-d.y,d.x);float t0=.97,t1=D-l.z,t=mix(t0-.05,t1,pow(float(gl_VertexID/2)/64.,1.7)),u=clamp((t-t0)/(t1-t0),0.,1.),b=.40*D*u*(1.-u)*(gl_InstanceID%2==0?1.:-1.),v=(float(gl_VertexID%2)*2.-1.)*(.085+upx/R);
 g=vec3(t,v,u);h=vec4(wSince(0.),l.w,float(gl_InstanceID),upx/R);vec2 p=d*t+e*(b+v),up=normalize(c0),rx=vec2(up.y,-up.x);gl_Position=vec4(toClip(c0+(rx*p.x+up*p.y)*R),0.,1.);}`;
var SF=`#version 300 es
precision highp float;in vec3 g;flat in vec4 h;uniform float al;uniform highp sampler2D NT;out vec4 f;const vec3 INK=vec3(.094,.122,.106),PINE=vec3(.204,.384,.282);
float nz(vec2 v){vec2 i=floor(v),g=v-i;return textureLod(NT,(i+g*g*(3.-2.*g)+.5)/256.,0.).r;}
void main(){vec4 o=vec4(0.);float t=g.x,u=g.z,pu=h.w,ls=h.x-mix(1.5,h.y,u),lt=ls>0.?min(1.,ls/.12)*exp(-max(0.,ls-.12)/.5):0.;vec3 C=mix(INK,PINE,min(1.,lt*1.6));
 for(int k=0;k<7;k++){float fk=float(k),of=(fk-3.)*.011*(.4+1.6*smoothstep(.0,.25,u))+.012*(nz(vec2(t*1.7+fk*9.,h.z*5.+fk))-.5),w=(.0036+.0042*nz(vec2(t*3.,fk*7.+h.z)))*(1.+.9*lt),e=max(w,pu),a=(1.-smoothstep(e*.5-pu*.5,e*.5+pu*.5,abs(g.y-of)))*min(1.,w/pu);if(a>0.){a*=(.62+.38*lt)*(.55+.45*nz(vec2(t*5.,fk*3.)));o=vec4(C*a,a)+o*(1.-a);}}
 o*=al;if(o.a<.004)discard;f=o;}`;
function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log('dial',gl.getShaderInfoLog(x));return x}
function prog(v,f,names){var P=gl.createProgram();gl.attachShader(P,sh(35633,v));gl.attachShader(P,sh(35632,f));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))console.log('dial link',gl.getProgramInfoLog(P));names.forEach(function(x){P[x]=gl.getUniformLocation(P,x)});return P}
var ink=typeof Enso=='function'&&!!Enso.INK,PG=null,SP,nt,va=gl.createVertexArray(),vp=gl.createVertexArray(),pDb=null,v0=gl.createVertexArray(),bp=gl.createBuffer(),bk=gl.createBuffer(),br=gl.createBuffer(),bi=gl.createBuffer(),wAt=-1,wDb=null,LO=[0,5,13,45],HI=[5,13,45,1e9];
/* the circle round each topic: only topics in view are drawn */
var TB=N.topics.map(function(t){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,lo=1e9,hi=0,i;for(i=t.p0;i<t.p1;i++){var x=N.P[2*i],y=N.P[2*i+1],r=N.r?N.r[i]:R;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(r<lo)lo=r;if(r>hi)hi=r}return{x:(x0+x1)/2,y:(y0+y1)/2,R:Math.hypot(x1-x0,y1-y0)/2+1.2*hi,lo:lo,hi:hi,p0:t.p0,p1:t.p1}});
function init(w){var place=ink?'{fo.y=mix(1.,ik,smoothstep(3.,4.,zk.x));if(zk.y>0.){at=openAt(a,zk.y);fo.y*=1.-smoothstep(.30,.62,zk.y);}}':'{}',vs=VS.replace('WAVE',w.GLSL).replace('INKAT',ink?Enso.INK:'').replace('PLACE',place);
 PG=[0,1,2,3].map(function(l){var h='#version 300 es\n#define LV '+l+'\n';return prog(h+vs,h+FS,['V','S','zk','rg','upx','F','I0','sk','al','NT','uW'])});SP=prog(SV.replace('WAVE',w.GLSL),SF,['V','S','c0','R','upx','lk','al','NT','uW']);
 var d=new Uint8Array(65536),x=12345;for(i=0;i<65536;i++){x=Math.imul(x^x>>>15,2246822519)+i*2654435761|0;x^=x<<13;x^=x>>>17;x^=x<<5;d[i]=x>>>11}nt=gl.createTexture();gl.activeTexture(33991);gl.bindTexture(3553,nt);gl.pixelStorei(3317,1);gl.texImage2D(3553,0,33321,256,256,0,6403,5121,d);gl.pixelStorei(3317,4);gl.texParameteri(3553,10240,9729);gl.texParameteri(3553,10241,9729);gl.activeTexture(33984);
 var kr=new Uint8Array(n*2);for(i=0;i<n;i++){kr[2*i]=N.K[i];kr[2*i+1]=N.rank?N.rank[i]:128}gl.bindVertexArray(null);gl.bindBuffer(34962,bp);gl.bufferData(34962,N.P,35044);gl.bindBuffer(34962,bk);gl.bufferData(34962,kr,35044);gl.bindBuffer(34962,br);gl.bufferData(34962,N.r||new Float32Array(n).fill(R),35044);gl.bindBuffer(34962,bi);gl.bufferData(34962,new Float32Array(n).fill(1),35044);
 if(ink){var q=gl.createProgram(),tf=gl.createTransformFeedback(),v1=gl.createVertexArray();gl.attachShader(q,sh(35633,'#version 300 es\nprecision highp float;layout(location=0)in vec2 a;out float io;'+Enso.INK+'void main(){io=inkAt(a);gl_Position=vec4(0.);}'));gl.attachShader(q,sh(35632,'#version 300 es\nprecision highp float;out vec4 f;void main(){f=vec4(0.);}'));gl.transformFeedbackVaryings(q,['io'],35981);gl.linkProgram(q);if(!gl.getProgramParameter(q,gl.LINK_STATUS))console.log('dial ink',gl.getProgramInfoLog(q));gl.bindVertexArray(v1);gl.bindBuffer(34962,bp);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);gl.bindBuffer(34962,null);gl.useProgram(q);gl.bindTransformFeedback(36386,tf);gl.bindBufferBase(35982,0,bi);gl.enable(35977);gl.beginTransformFeedback(0);gl.drawArrays(0,0,n);gl.endTransformFeedback();gl.disable(35977);gl.bindBufferBase(35982,0,null);gl.bindTransformFeedback(36386,null);gl.bindVertexArray(null)}}
/* attributes, from point `at` on */
function dots(db){gl.bindVertexArray(vp);if(db==pDb)return;pDb=db;[[0,bp,2,5126,8,0],[1,bk,1,5121,2,0],[2,db,1,5126,4,0],[3,bk,1,5121,2,1],[4,br,1,5126,4,0],[5,bi,1,5126,4,0]].forEach(function(x){gl.bindBuffer(34962,x[1]);gl.enableVertexAttribArray(x[0]);gl.vertexAttribPointer(x[0],x[2],x[3],false,x[4],x[5])})}
function wire(at,db){if(at==wAt&&db==wDb)return;wAt=at;wDb=db;[[0,bp,2,5126,8,0],[1,bk,1,5121,2,0],[2,db,1,5126,4,0],[3,bk,1,5121,2,1],[4,br,1,5126,4,0],[5,bi,1,5126,4,0]].forEach(function(x){gl.bindBuffer(34962,x[1]);gl.enableVertexAttribArray(x[0]);gl.vertexAttribPointer(x[0],x[2],x[3],false,x[4],x[5]+at*x[4]);gl.vertexAttribDivisor(x[0],1)})}
/* runs of points to draw at one level of detail */
function runs(v,l,all){var c=Math.cos(v.roll),s=Math.sin(v.roll),ax=v.h*v.W/v.H+3*v.px,ay=v.h+3*v.px,lo=LO[l]*v.px,hi=HI[l]*v.px,o=[],e=null;for(var i=0;i<TB.length;i++){var t=TB[i];if(t.hi<lo||t.lo>=hi)continue;if(!all){var x=t.x-v.x,y=t.y-v.y;if(Math.abs(c*x+s*y)>ax+t.R||Math.abs(-s*x+c*y)>ay+t.R)continue}if(e&&t.p0-e[1]<260)e[1]=t.p1;else o.push(e=[t.p0,t.p1])}return o}
function pass(v,w,F,one,a,k,db,skip){var zk=Math.max(0,Math.min(1,(v.Z||0)-4));for(var l=0;l<4;l++){var o,q=one>=0?(N.r?N.r[one]:R)/v.px:0;if(one>=0)o=q>=LO[l]&&q<HI[l]?[[one,one+1]]:[];else o=runs(v,l,zk>0);if(!o.length)continue;var g=PG[l];gl.useProgram(g);w.uniforms(gl,g);gl.uniform4f(g.V,v.x,v.y,v.h,v.roll);gl.uniform2f(g.S,v.W,v.H);gl.uniform2f(g.rg,LO[l],HI[l]);gl.uniform1f(g.upx,v.px);gl.uniform1i(g.F,F);gl.uniform1i(g.sk,skip==null?-1:skip);gl.uniform2f(g.al,a,k);gl.uniform2f(g.zk,v.Z||0,zk);if(l==3)gl.uniform1i(g.NT,7);
 if(!l){dots(db);o.forEach(function(x){gl.drawArrays(0,x[0],x[1]-x[0])});continue}
 gl.bindVertexArray(va);o.forEach(function(x){wire(x[0],db);gl.uniform1i(g.I0,x[0]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,8,x[1]-x[0])})}}
function strands(v,w,b,foc,d,ver){if(lkc.k!=foc+'.'+ver)lkc={k:foc+'.'+ver,l:links(foc,w,d)};gl.bindVertexArray(v0);gl.useProgram(SP);w.uniforms(gl,SP);gl.uniform4f(SP.V,v.x,v.y,v.h,v.roll);gl.uniform2f(SP.S,v.W,v.H);gl.uniform2f(SP.c0,N.P[2*foc],N.P[2*foc+1]);gl.uniform1f(SP.R,N.r?N.r[foc]:R);gl.uniform1f(SP.upx,v.px);gl.uniform4fv(SP.lk,lkc.l.v);gl.uniform1f(SP.al,b);gl.uniform1i(SP.NT,7);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,130,4)}
/* draw(view,wave,{alpha, solo:point, reveal:0..1}): solo = the next question alone, from its kernel outward; at the very end its neighbours come in, already on the clock of the coming focus */
function links(p,w,h){var x=N.P[2*p],y=N.P[2*p+1],r=N.r?N.r[p]:R,q=Math.hypot(x,y),ux=x/q,uy=y/q,L=N.links||[],l=[];for(var i=0;i<L.length;i+=2)if(L[i+1]==p){var m=L[i],dx=N.P[2*m]-x,dy=N.P[2*m+1]-y;l.push([(dx*uy-dy*ux)/r,(dx*ux+dy*uy)/r,.8*(N.r?N.r[m]:R)/r,h[m]])}
 l.sort(function(a,b){return a[3]-b[3]});l=l.slice(0,4);while(l.length<4)l.push([0,0,0,0]);return{v:new Float32Array([].concat.apply([],l))}}
var lkc={};
return{R:R,set:function(p){foc=p;return this},draw:function(v,w,o){o=o||{};if(!PG)init(w);var a=o.alpha==null?1:o.alpha;if(a<=0)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.activeTexture(33991);gl.bindTexture(3553,nt);gl.activeTexture(33984);
 if(o.solo>=0){var k=o.reveal==null?1:o.reveal,b=w.ahead?w.ahead(gl,o.solo,k>.9):null;if(b&&k>.8){var e=Math.pow((k-.8)/.2,2);strands(v,w,e,o.solo,b.delay,'next');pass(v,w,o.solo,-1,e,1,b,o.solo)}pass(v,w,o.solo,o.solo,a,k,w.buffer(gl))}
 else if(!(ink&&v.Z>=4.62)){var c=(v.h-.0022)/.0035,b=foc>=0?a*(1-(c<0?0:c>1?1:c)):0,d=w.buffer(gl);if(b>.01)strands(v,w,b,foc,w.delay,w.version);pass(v,w,foc,-1,a,1,d)}gl.bindVertexArray(null)}}}
