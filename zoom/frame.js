/* Frame(stage, {levels, onZ, onLoop, onJump, labels, next}): the page's own scroll drives Z from 0 (one question) to 4 (all 32 apps).
   stage      the element that holds the canvas(es); the frame wraps it in a tall track, pins it and adds the words.
   levels     words of one round, from Frame.words(WORLD, step, nextStep) at the foot of this file (steps: tour.js)
   onZ(Z,s)   every frame while the stage is in view (under reduced motion only when something changed); s = {box,rest,moving,level,calm,looping}
              box = {x,y,w,h} in stage pixels, free of words at this Z: put the middle of the picture there; the drawing itself runs to every edge.
   onLoop()   called at Z = 5, picture unchanged; make the new question the focus and return its words (levels). The frame then calls onZ(0).
   onJump(l)  a level was chosen on the scale.
   labels(l,s) optional; at rest at level l: at most three {x,y,side:'r|l|t|b',gap,b:'name',s:'small',line:x where a thin line to it starts} and numerals {num,x,y}, in stage pixels.
              Frame.dial(WORLD, point, screen) gives them for the question: the five day rings and its depth.
   No wheel, touch or key is captured. The loop never moves the page in a way that shows. */
function Frame(stage,o){'use strict';
var D=document,N=5,HEAD=.07,TAIL=.48,still=matchMedia('(prefers-reduced-motion:reduce)').matches,LT=o.loopSeconds||7,nx=o.next||{name:'Research',href:'#research'};
function el(t,c,p,h){var e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;if(p)p.appendChild(e);return e}
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function cl(x,a,b){return x<a?a:x>b?b:x}function ss(a,b,x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)}
var track=stage.closest('.f-track');if(!track){track=el('div','f-track');stage.parentNode.insertBefore(track,stage);track.appendChild(stage)}stage.classList.add('f-stage');stage.tabIndex=-1;if(still)stage.classList.add('f-calm');
var ui=el('div','f-ui',stage),skip=el('a','f-skip',ui,'Skip the drawing');skip.href=nx.href;
var labs=[0,1,2].map(function(){var e=el('div','f-lab',ui);e.setAttribute('aria-hidden','true');return e});
var NS='http://www.w3.org/2000/svg',rays=D.createElementNS(NS,'svg');rays.setAttribute('class','f-rays');rays.setAttribute('aria-hidden','true');ui.insertBefore(rays,labs[0]);
/* the real links of the thing that has a name: one line to each question, a ring round it */
function ray(q){var h='';q.rays.forEach(function(t,i){var dx=t[0]-q.x,dy=t[1]-q.y,l=Math.hypot(dx,dy)||1,a=q.r*.8/l,b=1-t[2]/l,w=(i%2?1:-1)*.12;if(l>q.r+t[2])h+='<path d="M'+(q.x+dx*a).toFixed(1)+' '+(q.y+dy*a).toFixed(1)+'Q'+(q.x+dx/2-dy*w).toFixed(1)+' '+(q.y+dy/2+dx*w).toFixed(1)+' '+(q.x+dx*b).toFixed(1)+' '+(q.y+dy*b).toFixed(1)+'"/>';h+='<circle cx="'+t[0].toFixed(1)+'" cy="'+t[1].toFixed(1)+'" r="'+(t[2]*1.02).toFixed(1)+'"/>'});rays.innerHTML=h+'<circle cx="'+q.x.toFixed(1)+'" cy="'+q.y.toFixed(1)+'" r="'+(q.r*.84).toFixed(1)+'"/>'}
var lead1=el('div','f-lead',ui),nums=el('div','f-nums',ui);nums.setAttribute('aria-hidden','true');
var open=el('div','f-open f-mist',ui),foot=el('div','f-foot f-mist',ui),says=el('ol','f-says',foot),lis=[],bt=[],i;
for(i=0;i<N+1;i++)lis.push(el('li','',says));
var sc=el('nav','f-scale',foot);sc.setAttribute('aria-label','Zoom level');el('h3','',sc,'Questions in view');var ol=el('ol','',sc),rule=el('div','f-rule');
for(i=0;i<N;i++)(function(i){var b=el('button','',el('li','',ol),'<span></span><i></i>');b.type='button';b.onclick=function(e){if(e.detail)b.blur();if(loop)return;if(o.onJump)o.onJump(i);travel(i)};bt.push(b)})(i);
var bead=el('div','f-bead');sc.appendChild(rule);sc.appendChild(bead);
var hint=el('div','f-hint',foot);hint.setAttribute('aria-hidden','true');
var W,round=0;
function fill(w){W=w;w.list.forEach(function(v,i){lis[i].innerHTML='<b'+(v.big.length>110?' class="f-long"':'')+'>'+esc(v.big)+'</b><span>'+esc(v.line)+'</span>';bt[i].firstChild.textContent=v.name;bt[i].lastChild.textContent=v.count;bt[i].setAttribute('aria-label',v.name+': '+v.count+(v.count=='1'?' question':' questions')+' in view')});
 lb=el('button','f-loop',lis[N-1],esc(w.loop||'Follow a shared term into another app'));lb.type='button';lb.onclick=startLoop}
var lb,lead='';
function opening(end){if(lead===end)return;lead=end;open.innerHTML='<h2>'+esc(W.title)+'</h2><p'+(end?' class="f-note"':'')+'>'+esc(end?W.note:W.lead)+'</p>'}
/* ---- places ---- */
var S={calm:still},WD=1,H=1,LH=1,seg=1,head=1,box=[],cx=[],up=false;
function measure(){var r=stage.getBoundingClientRect(),v;WD=r.width;LH=r.height;H=LH;
 seg=(track.offsetHeight-LH)/(HEAD+N-1+TAIL);head=HEAD*seg;up=matchMedia('(max-width:860px),(max-aspect-ratio:1/1)').matches;
 var s=sc.getBoundingClientRect(),b0=ol.getBoundingClientRect();cx=bt.map(function(b){var q=b.getBoundingClientRect();return q.left+q.width/2-s.left});rule.style.left=cx[0]+'px';rule.style.width=cx[N-1]-cx[0]+'px';v=(b0.top+b0.height/2-s.top)+'px';rule.style.top=bead.style.top=v;
 var o1=open.getBoundingClientRect(),top=60,ot=o1.top-r.top,oh=o1.height,st=s.top-r.top;
 var was=lead,hq=oh,he=oh;if(up&&W){opening(0);hq=open.offsetHeight;opening(1);he=open.offsetHeight;lead='';opening(was===''?0:was)}
 box=[0,1,2,3,4].map(function(i){var e=lis[i],h=[].reduce.call(e.children,function(a,c){return a+c.offsetHeight},0),b=st-h-24,t=up&&(i==0||i==4)?ot+(i==0?hq:he)+14:top,x=!up&&i==0?o1.right-r.left+20:0;return{x:x,y:t,w:WD-2*x,h:Math.max(110,b-t)}});
 if(!up)box[0].x=0,box[0].w=WD;dirty=3}
function boxAt(z){if(z>4){var u=ss(4,5,z);return mix(box[4],box[0],u)}var i=cl(Math.floor(z),0,3);return mix(box[i],box[i+1],ss(0,1,z-i))}
function mix(a,b,u){return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,w:a.w+(b.w-a.w)*u,h:a.h+(b.h-a.h)*u}}
/* ---- scroll to Z: a rest at every level; the picture never runs against the hand ---- */
function pos(){return cl((-track.getBoundingClientRect().top-head)/seg,0,N-1)}
function flat(p){var i=Math.min(Math.floor(p),N-2);return i+ss(.08,.92,p-i)}
var p0=-1,raw=0,off=0,Z=0,tw=null,quiet=9,dir=1,finger=false,dirty=3,last=0,seen=false,cur=-2,cutT=0,loop=null,moved=false;
function step(dt){var p=pos(),dp=p-p0;if(p0<0){p0=p;raw=flat(p);Z=still?Math.round(p):raw;dp=0}
 if(keep>0){keep-=dt;if(pinned()){if(p>.002)place(0);p0=pos();raw=off=Z=0;quiet=9;return}keep=0}
 if(loop){if(!roll(dt))return;var u=cl(loop.t/LT,0,1);if(loop.t<=0){loop=null;if(pinned())place(N-1);p=pos();p0=p;raw=flat(p);off=4-raw;Z=4;quiet=0;return}Z=4+u*u*u*(u*(u*6-15)+10);if(u>=1){if(pinned())land();else loop.t=.999*LT}return}
 if(still){if(Math.abs(p-Z)>.6&&!cutT)cut(function(){Z=Math.round(pos())});p0=p;return}
 if(Math.abs(dp)>1e-5){var r2=flat(p),dr=r2-raw;if(!tw){dir=dp>0?1:-1;var eat=.6*Math.abs(dr);off=Math.abs(off)<=eat?0:off-Math.sign(off)*eat}else if(Math.abs(dp)>.02)tw=null;raw=r2;p0=p;quiet=0}else quiet+=dt;
 if(tw){tw.t+=dt;var v=cl(tw.t/tw.d,0,1);v=v<.5?4*v*v*v:1-Math.pow(2-2*v,3)/2;off=tw.a*(1-v);if(tw.t>=tw.d){tw=null;off=0}}
 else if(quiet>.14&&!finger||p<=0||p>=N-1){var g=raw+off,to=p<=0?0:p>=N-1?N-1:dir>0?Math.floor(g+.72):Math.ceil(g-.72);to=cl(to,0,N-1);var e=(to-g)*(1-Math.exp(-dt*4.6)),m=.07*dt;off+=Math.abs(to-g)<=m?to-g:Math.abs(e)<m?Math.sign(to-g)*m:e}
 var goal=cl(raw+off,0,N-1),d=(goal-Z)*(1-Math.exp(-dt*(tw?60:12))),mx=3.6*dt;Z+=cl(d,-mx,mx);if(Math.abs(goal-Z)<3e-4)Z=goal}
function cut(f){stage.classList.add('f-cut');cutT=setTimeout(function(){cutT=0;f();dirty=3;stage.classList.remove('f-cut')},170)}
/* the page moves inside the pinned stage, which cannot be seen; the picture travels on its own time */
function place(i){scrollTo({top:Math.round(track.getBoundingClientRect().top+scrollY+head+seg*i+(i==N-1?.1*seg:0)),behavior:'instant'})}
function travel(i){keep=0;place(i);var p=pos();if(still){p0=p;cut(function(){Z=i});return}raw=flat(p);p0=p;off=Z-raw;tw={a:off,t:0,d:.7+.55*Math.min(4,Math.abs(off))};quiet=0}
/* ---- round again: Z 4 to 5, then the same picture is Z 0 of the next question ---- */
/* First the page glides until the stage is pinned again, then it stands in the middle of the track: whoever scrolls during the passage has room, and the picture stays where it is.
   Scrolling on makes the passage quicker, scrolling back turns it round; whoever leaves the stage (menu, End key) finds the ring closed again. */
var keep=0;function pinned(){var r=track.getBoundingClientRect();return r.top<1&&r.bottom>LH-1}
function roll(dt){if(loop.y==null){var r=track.getBoundingClientRect(),d=r.bottom-LH;if(d<-.5){loop.g+=dt;scrollTo({top:scrollY+d*Math.min(1,1-Math.exp(-dt*9)+.02)-.5,behavior:'instant'});if(loop.g<.7)return false}place(2);loop.y=scrollY}
 var e=scrollY-loop.y;if(!pinned())loop.to=-3;else if(Math.abs(e)>80){loop.to=e<0?-3:2.4;loop.y=scrollY}
 loop.v+=(loop.to-loop.v)*(1-Math.exp(-dt*6));loop.t+=loop.v*dt;return true}
function startLoop(){if(loop||Z<3.9)return;var v=W.via;if(still){cut(land);return}lis[N].innerHTML=v?'<b>'+esc(v.big)+'</b><span>'+esc(v.line)+'</span>':'';loop={t:0,y:null,g:0,v:1,to:1}}
function land(){if(o.onZ&&!still){info(5);o.onZ(5,S)}var w=o.onLoop&&o.onLoop();round++;stage.classList.add('f-again');loop=null;if(w)fill(w);lead='';place(0);p0=pos();raw=0;off=0;tw=null;Z=0;quiet=9;moved=false;cur=-2;dirty=3;keep=still?0:.6;words();measure();stage.focus({preventScroll:true})}
/* ---- words, scale, labels ---- */
var calmT=0,pz=-1,labOn=-1;
function info(z){S.w=WD;S.h=LH;S.box=boxAt(z);S.level=Math.min(4,Math.round(z));S.rest=1-ss(0,.25,Math.abs(z-Math.round(z)));S.looping=!!loop}
function words(){var l=Math.round(Z),near=Math.abs(Z-l),say=loop?(Z>4.1&&Z<4.93?5:Z<4.03?4:-1):near<(l==4?.1:.3)?l:-1;if(say!=cur){cur=say;lis.forEach(function(e,i){e.classList.toggle('on',i==say)})}
 if(Z>.3)moved=true;var end=Z>2;opening(end?1:0);open.style.opacity=loop?0:end?ss(3.9,3.99,Z):1-ss(.05,.2,Z);open.style.visibility=open.style.opacity==0?'hidden':'';
 sc.style.opacity=loop?0:1;stage.classList.toggle('f-looping',!!loop&&Z>4.03&&Z<4.97);var hx=loop?'':Z<.12&&!moved||Z<.02?'Scroll to zoom out':Z>3.97?'Scroll on to '+nx.name:'';if(hx&&hx!=hint.w){hint.w=hx;hint.innerHTML=esc(hx)+'<svg viewBox="0 0 11 20" aria-hidden="true"><path d="M5.5 1v17M1 13.5l4.5 4.5 4.5-4.5"/></svg>'}hint.classList.toggle('on',!!hx);
 var z=Math.min(4,Z),i=Math.min(3,Math.floor(z));bead.style.transform='translateX('+(cx[i]+(cx[i+1]-cx[i])*(z-i)).toFixed(1)+'px)';bt.forEach(function(b,k){if(k==l)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}
function paint(dt){var mv=Math.abs(Z-pz)>2e-4;pz=Z;calmT=mv?0:calmT+dt;info(Z);S.moving=mv;words();if(o.onZ)o.onZ(Z,S);
 var l=Math.round(Z),want=!loop&&Math.abs(Z-l)<.004&&(calmT>.2||still||api.hold)?l:-1;if(want!=labOn){labOn=want;if(want<0){labs.forEach(function(e){e.classList.remove('on')});lead1.classList.remove('on');nums.classList.remove('on');rays.classList.remove('on')}}if(want>=0&&o.labels)label(want)}
function hit(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h}
function label(l){var all=o.labels(l,S)||[],g=all.filter(function(q){return!q.num}).slice(0,3),m=all.filter(function(q){return q.num}),ln=g[0]&&g[0].line;nums.classList.toggle('on',m.length>0);if(m.length){while(nums.childNodes.length<m.length)el('span','',nums);m.forEach(function(q,i){var e=nums.childNodes[i];if(e.textContent!=q.num)e.textContent=q.num;e.style.transform='translate('+q.x.toFixed(1)+'px,'+q.y.toFixed(1)+'px) translate(-50%,-50%)'})}
 var rq=g.filter(function(q){return q.rays})[0];if(rq)ray(rq);rays.classList.toggle('on',!!rq);lead1.classList.toggle('on',!!ln);if(ln){lead1.style.width=Math.max(0,g[0].x-ln)+'px';lead1.style.transform='translate('+ln.toFixed(1)+'px,'+g[0].y.toFixed(1)+'px)'}
 var r=stage.getBoundingClientRect(),f=foot.getBoundingClientRect(),no=[{x:0,y:up?S.box.y+S.box.h:f.top-r.top+f.height*.62,w:WD,h:LH},{x:0,y:0,w:WD,h:56}];if(!up){var rg=D.createRange();rg.selectNodeContents(lis[l]);var tx=rg.getBoundingClientRect(),q1=sc.getBoundingClientRect();[tx,q1].forEach(function(t){no.push({x:t.left-r.left-26,y:t.top-r.top-14,w:t.width+52,h:t.height+28})})}if(open.style.visibility!='hidden'){var q0=open.getBoundingClientRect();no.push({x:q0.left-r.left-8,y:q0.top-r.top-8,w:q0.width+16,h:q0.height+16})}
 labs.forEach(function(e,i){var q=g[i];if(!q){e.classList.remove('on');return}var t='<b>'+esc(q.b)+'</b>'+(q.s?'<span>'+esc(q.s)+'</span>':'');if(e.h!=t){e.h=t;e.innerHTML=t}
  var a=q.side||'r',gap=q.gap==null?12:q.gap,room=a=='r'?WD-14-q.x-gap:a=='l'?q.x-gap-14:220;e.style.maxWidth=Math.max(80,Math.min(up?170:230,room))+'px';e.style.textAlign=a=='l'?'right':a=='r'?'left':'center';
  var w=e.offsetWidth,h=e.offsetHeight,X=a=='r'?q.x+gap:a=='l'?q.x-gap-w:q.x-w/2,Y=a=='t'?q.y-gap-h:a=='b'?q.y+gap:q.y-10;X=cl(X,12,WD-w-12);var b={x:X-5,y:Y-3,w:w+10,h:h+6};
  if(no.some(function(z){return hit(z,b)})){e.classList.remove('on');return}no.push(b);e.style.transform='translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px)';e.classList.add('on')})}
/* ---- running ---- */
fill(o.levels);opening(0);measure();new ResizeObserver(measure).observe(stage);addEventListener('resize',measure);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(measure);
new IntersectionObserver(function(e){seen=e[0].isIntersecting;last=0;dirty=3},{rootMargin:'120px 0px'}).observe(track);
addEventListener('click',function(){keep=0},true);addEventListener('touchstart',function(){finger=true},{passive:true});['touchend','touchcancel'].forEach(function(n){addEventListener(n,function(e){finger=!!e.touches&&e.touches.length>0;quiet=0},{passive:true})});
var api={hold:false,travel:travel,loop:startLoop,land:land,box:boxAt,measure:measure,track:track,Z:function(){return Z},round:function(){return round},
 /* set(Z): stand still at Z with the words of that place, for pictures; free() gives the page back */
 set:function(z){api.hold=true;stage.classList.add('f-still');loop=z>4?{t:0,y:0}:null;place(Math.min(4,Math.round(z)));Z=z;pz=z;calmT=9;moved=z>.3;cur=-2;words();measure();paint(0)},free:function(){api.hold=false;stage.classList.remove('f-still');loop=null;p0=-1}};
requestAnimationFrame(function f(n){requestAnimationFrame(f);if(!seen||D.hidden||api.hold){last=0;return}var dt=last?Math.min((n-last)/1000,.05):.016;last=n;step(dt);if(still&&!dirty)return;if(dirty>0)dirty--;paint(dt)});
return api}
/* Words of one round, counted from WORLD. s = this step of the tour (tour.js: {q,app,exam,ask,via}), n = the next one, r = how many rounds came before.
   The first round explains the drawing; every later one says only what is particular about its place. */
Frame.does=['','remember','understand','apply what you know','analyze','evaluate','create'];
Frame.step=function(k,r,before){return(r&&k==before+1?'One step deeper: it asks':r&&k==1?'A new climb begins: it asks':'It asks')+' you to '+Frame.does[k]+'.'};
Frame.words=function(w,s,n,r,before){r=r||0;var F=function(n){return String(n).replace(/\B(?=(\d{3})+$)/g,',')},t=w.topics[w.T[s.q]],a=w.areas[t.area],q=function(x){return x.q+x.tf},T=w.topics.filter(function(x){return x.app==t.app}),I=T.filter(function(x){return x.area==t.area}),S=function(l){return l.reduce(function(s,x){return s+q(x)},0)},na=w.areas.filter(function(x){return x.app==t.app}).length,P=function(n,s){return F(n)+' '+s+(n==1?'':'s')},k=w.K[s.q],kn=w.K[n.q],A=w.apps[t.app],own={},big=I.slice().sort(function(x,y){return q(y)-q(x)})[0],i;
 for(i=0;i<w.shared.length;i++)if(w.shared[i]>=A.p0&&w.shared[i]<A.p1)own[w.shared[i]]=1;
 var small=matchMedia('(max-width:860px),(max-aspect-ratio:1/1)').matches,d=Frame.step(k,r,before);
 return{title:'From one question to 32 apps',
 lead:'This is a map of the 32 exam-preparation apps I have built. It starts inside one question and moves out until all of them are in view.',
 note:'Every question, link and number here is real, taken from the apps’ own files. The drawn form and its movement are my composition.',
 loop:(kn==k+1?'One step deeper: follow “':'Follow “')+n.via.term.replace(/-/g,'-\u2060')+'” into another app',
 via:{big:n.via.term,line:'This term is taught in the '+s.app+' app and in the '+n.app+' app.'},
 list:[{name:'One question',count:'1',big:s.ask,line:!r?'One question for '+s.exam+'. The rings show when it comes back: after 1, 3, 7, 14 and 30 days.':'One question for '+s.exam+(small?'. Depth '+k+' of 6. '+d:', reached through the term '+s.via.term+'.')},
  {name:'Topic',count:F(q(t)),big:t.n,line:!r?'One topic: '+P(q(t),'question')+', each with its own clock. The green light is one answer: it counts for the whole topic.':'One topic: '+P(q(t),'question')+' and '+P(t.m,'study material')+'.'},
  {name:'Exam area',count:F(S(I)),big:a.n,line:'One of '+na+' exam areas in this app: '+P(I.length,'topic')+' and '+P(S(I),'question')+'.'+(!r?' Every topic is a cell of its own. One answer counts for the whole area.':'')+(r&&I.length>1?big==t?' The largest topic is the one you came from.':' The largest topic is '+big.n+'.':'')},
  {name:'App',count:F(S(T)),big:s.app,line:'One of 32 apps: '+P(na,'exam area')+', '+P(T.length,'topic')+', '+P(S(T),'question')+'.'+(r?' '+F(Object.keys(own).length)+' of its terms'+' also appear in other apps.':' One answer counts toward its readiness score.')},
  {name:'All 32 apps',count:'88,000+',big:'All 32 apps',line:!r?'88,000+ questions. The fine lines join apps that share a term. 457 terms appear in more than one app.':n.q==w.begin?'The next question is the one you began with.':kn==k+1?'88,000+ questions. The next one goes one step deeper.':k==6?'That was the deepest kind of question. The next climb begins in another app.':'88,000+ questions. The next one begins a new climb.'}]}};
/* What stands on the dial at rest (wide screens): 1 3 7 14 30 on the rings, and how deep the question asks. screen(x,y) = place on the plate -> stage pixels. */
Frame.dial=function(w,p,screen,s){if(s.w<=860||s.w<s.h)return[];var x=w.P[2*p],y=w.P[2*p+1],c=screen(x,y),e=screen(x+w.r[p],y),R=Math.hypot(e[0]-c[0],e[1]-c[1]),k=w.K[p],o=[['1',.59],['3',.675],['7',.77],['14',.88],['30 days',1]].map(function(q){return{num:q[0],x:c[0]+R*q[1]*Math.cos(.12),y:c[1]+R*q[1]*Math.sin(.12)}}),a=k<2?1.1:.62,ly=c[1]-.45*R*Math.sin(a),lx=c[0]+.45*R*Math.cos(a);/* the line starts on the green part itself */
 var edge=c[0]+Math.sqrt(Math.max(0,R*R-(ly-c[1])*(ly-c[1])))+14;if(k>0&&k<7&&s.w-edge>130)o.push({x:edge,y:ly,side:'r',gap:8,line:lx,b:'Depth '+k+' of 6',s:Frame.step(k,s.round,s.before)});return o};
