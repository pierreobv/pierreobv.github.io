/* NEXT Up, the site. No libraries. */
(function(){
'use strict';
var D=document,W=window,R=D.documentElement;
function $(s,r){return (r||D).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s));}
function clamp(x,a,b){return x<a?a:x>b?b:x;}
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t);}
function mix(a,b,t){return a+(b-a)*t;}
var calm=!!(W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);if(calm)R.classList.add('calm');
/* Everything left of an arrow edge at x = e. The edge is cut at 52 degrees, like everything here. */
function cut(el,e,w,h){var t=h/2/1.28;el.style.clipPath=e<=-t?'polygon(0 0,0 0,0 0)':e>=w?'none':'polygon(-9px 0,'+e.toFixed(1)+'px 0,'+(e+t).toFixed(1)+'px 50%,'+e.toFixed(1)+'px 100%,-9px 100%)';}
function stamp(el){el.classList.remove('stamp');void el.offsetWidth;el.classList.add('stamp');}

/* ================= the drawings ================= */
var ptr={x:null,y:null};
var LOOK={
  bell:{w:860,o:{shape:'bell',per:8.5,lw:2.4,ground:0,cut:.735,shadow:[.60,.815,.40,.07],cam:{ro:[0,1.75,7.2],ta:[0,.66,0],fov:.205,near:4.5,far:10}}},
  mic:{w:520,o:{shape:'mic',per:8.5,lw:2.4,ground:1,A:[-.35,.03,0,0],cam:{ro:[0,.4,9],ta:[0,-.35,0],fov:.27,near:5,far:13}}},
  robot:{w:640,o:{shape:'robot',cap:.835,per:8.5,lw:2.4,ground:0,A:[-.38,.02,-.03,1],B:[-1,0,.5,0],cam:{ro:[0,.1,8],ta:[0,-.16,0],fov:.2,near:5,far:11}}},
  robot2:{w:640,o:{shape:'robot',cap:.835,per:8.5,lw:2.4,ground:0,A:[-.3,.02,.03,1],B:[-.7,0,.1,0],cam:{ro:[0,.1,8],ta:[0,-.16,0],fov:.2,near:5,far:11}}},
  'switch':{w:520,o:{shape:'switch',per:8.5,lw:2.4,ground:0,A:[.26,0,0,0],cam:{ro:[1.9,.9,11],ta:[0,0,0],fov:.225,near:7,far:15}}}
};
var props={},raf=0,last=0,slow=0;
function near(a,b,e){return Math.abs(a-b)<(e||.006);}
/* the light, or the eyes, follow the pointer */
function rel(p){if(ptr.x==null)return null;var r=p.el.getBoundingClientRect();return [clamp((ptr.x-r.left-r.width/2)/(W.innerWidth*.5),-1.2,1.2),clamp((ptr.y-r.top-r.height/2)/(W.innerHeight*.5),-1.2,1.2)];}
function to(o,i,v,k){if(near(o[i],v)){o[i]=v;return false;}o[i]+=(v-o[i])*k;return true;}
function lit(p){var q=rel(p),L=p.ink.light,go=false,t=q?[clamp(q[0]*1.5,-1.1,1.1),clamp(.62-q[1]*.9,.12,1.15)]:[-.55,.7];if(p.k==='mic'&&hangs())t=[-t[0],-t[1]];go=to(L,0,t[0],.3)||go;go=to(L,1,t[1],.3)||go;return go;}
/* on a phone the microphone hangs from the ceiling, as in a boxing ring. The light still comes from above. */
function hangs(){return matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches;}
var STEP={
  bell:function(p){var A=p.ink.A,s=p.s,go=lit(p);
    if(s.down){A[0]=1;go=true;}else if(A[0]>0){A[0]=A[0]>.5?.35:0;go=true;}
    if(s.k!=null){A[1]=.052*Math.sin(s.k*2.1+.8)*Math.exp(-s.k*.26);if(++s.k>16){s.k=null;A[1]=0;}go=true;}
    return go;},
  mic:function(p){var A=p.ink.A,q=rel(p),go=lit(p);go=to(A,0,-.35+(q?q[0]*.32:0)+(p.s.yaw||0),.3)||go;go=to(A,1,.03+(q?q[1]*.10:0),.3)||go;return go;},
  robot:function(p){return head(p,-.38,p.s.look);},
  robot2:function(p){var B=p.ink.B,A=p.ink.A,z=p.s.sleep?1:0,go=head(p,-.26,null,z);p.ink.ground=z;if(z){A[3]=0;}else A[3]=1;go=to(B,1,z,.4)||go;return go;},
  'switch':function(p){var A=p.ink.A,s=p.s,t=s.off?-.26:.26,q=rel(p),go=lit(p);s.v=(s.v||0)*.45+(t-A[0])*.62;A[0]+=s.v;if(near(A[0],t,.003)&&Math.abs(s.v)<.003)A[0]=t;else go=true;go=to(A,1,q?q[0]*.24:0,.3)||go;return go;}
};
function head(p,yaw,look,still){var A=p.ink.A,B=p.ink.B,q=look||rel(p),go=lit(p),s=p.s;
  if(still){go=to(A,1,.2,.2)||go;go=to(A,2,.13,.2)||go;return go;}
  go=to(A,0,yaw+(q&&!look?q[0]*.3:0),.3)||go;go=to(A,1,q?q[1]*(look?.12:.16):.02,.3)||go;go=to(A,2,-.03,.3)||go;go=to(B,0,q?clamp(q[0]*1.6,-1,1):-.8,.45)||go;go=to(B,2,q?clamp(-q[1]*1.4,-1,1):.2,.45)||go;
  if(s.wink){B[1]=[.6,1,.6,0][4-s.wink]||0;s.wink--;go=true;}return go;}
function tick(t){raf=0;
  if(t-last>=60){if(last&&t-last<400)slow=slow*.8+(t-last)*.2;last=t;
    for(var k in props){var p=props[k];if(p.on&&p.awake&&p.ink&&p.ink.ready){p.awake=STEP[k](p);p.ink.draw();}}
    if(slow>105&&!W.__keep){for(k in props)if(props[k].ink)props[k].ink.q=Math.max(.45,props[k].ink.q*.75);slow=66;}
  }
  for(var j in props)if(props[j].on&&props[j].awake){raf=requestAnimationFrame(tick);break;}
  if(!raf)last=0;}
function wake(k){var p=props[k];if(!p)return;p.awake=true;if(p.on&&!raf)raf=requestAnimationFrame(tick);}
function wakeAll(){for(var k in props)if(props[k].on)wake(k);}
function scaleOf(p){return clamp(p.el.clientWidth/LOOK[p.k].w,.52,1.25);}
function start(p){if(p.ink||p.no||!W.Ink)return;var L=LOOK[p.k],s=scaleOf(p),o=Object.assign({},L.o,{per:L.o.per*s,lw:Math.max(1.5,L.o.lw*s),edge:Math.max(.8,1.15*s),onready:function(){p.el.classList.add('live');wake(p.k);},onlost:function(){p.el.classList.remove('live');p.ink=null;p.no=true;}});
  p.ink=W.Ink.prop($('canvas',p.el),o);if(!p.ink)p.no=true;}
$$('[data-prop]').forEach(function(el){var k=el.getAttribute('data-prop');props[k]={k:k,el:el,s:{},on:false,awake:false};});
W.addEventListener('load',function(){
  if(!('IntersectionObserver' in W))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var p=props[e.target.getAttribute('data-prop')];p.on=e.isIntersecting;if(p.on){start(p);wake(p.k);}});},{rootMargin:'240px 0px'});
  for(var k in props)io.observe(props[k].el);
});
W.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;ptr.x=e.clientX;ptr.y=e.clientY;wakeAll();},{passive:true});
var rz=0;W.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){for(var k in props){var p=props[k];if(p.ink){var L=LOOK[k].o,s=scaleOf(p),o=p.ink.opts;o.per=L.per*s;o.lw=Math.max(1.5,L.lw*s);o.edge=Math.max(.8,1.15*s);}}wakeAll();onScroll();},120);});
if(!calm)setInterval(function(){['robot','robot2'].forEach(function(k){var p=props[k];if(p&&p.on&&p.ink&&!p.s.sleep&&Math.random()<.5){p.s.wink=4;wake(k);}});},2600);

/* ================= the bell on the counter ================= */
var JOBS=[
  ['Marco needs a yes on the stage.','The mail is written. Tap the bell to send it.','Sent.','Ring the bell to send the mail to Marco'],
  ['Tomas invited you to Lisbon.','Tuesday at ten. You are free. Tap to accept.','Accepted.','Ring the bell to accept the invitation'],
  ['Freya waits for a room.','The terrace is free that night. Tap to tell her.','Told.','Ring the bell to tell Freya'],
  ['The podcast is on Friday.','One page about your guest. Tap when you have read it.','Read.','Ring the bell when you have read it'],
  ['Send Priya the delegate list.','You did that yesterday. Tap to tick it off.','Done.','Ring the bell to tick it off'],
  ['Nothing left.','Go home. Or ring once more and start over.','','Ring the bell to start over']
],NX=$('#tickA .nx').outerHTML;
var bell=$('#bell'),tA=$('#tickA'),tB=$('#tickB'),cb=D.createElement('div'),at=0,busy=0,timer=0;cb.className='cutb';tA.after(cb);
function ticket(i){return NX+'<p><b>'+JOBS[i][0]+'</b><span>'+JOBS[i][1]+'</span></p>';}
function show(i){at=i;tA.innerHTML=ticket(i);tA.classList.remove('done');tB.innerHTML='';tB.style.clipPath=cb.style.clipPath='polygon(0 0,0 0,0 0)';$('#belltext').textContent=JOBS[i][3];busy=0;}
function slide(i){
  if(calm){show(i);return;}
  tB.innerHTML=ticket(i);var w=tA.offsetWidth,h=tA.offsetHeight,s=Math.max(70,w*.09),t=h/2/1.28,t0=0;busy=2;
  (function go(n){if(busy!==2)return;t0=t0||n;var u=ease((n-t0)/360),e=-t-10+u*(w+t+s+20);cut(cb,e,w,h);cut(tB,e-s,w,h);if(u<1)requestAnimationFrame(go);else show(i);})(performance.now());
}
function ring(){
  ding();props.bell.s.k=0;wake('bell');clearTimeout(timer);
  var n=(at+1)%JOBS.length;
  if(busy===2){busy=0;show(n);n=(at+1)%JOBS.length;}
  else if(busy===1){slide(n);return;}
  if(!JOBS[at][2]){slide(n);return;}
  busy=1;tA.innerHTML=NX+'<p><b>'+JOBS[at][2]+'</b></p>';tA.classList.add('done');stamp($('b',tA));
  $('#rung').textContent=JOBS[at][2]+' Next: '+JOBS[n][0]+' '+JOBS[n][1];
  timer=setTimeout(function(){slide(n);},760);
}
bell.addEventListener('pointerdown',function(){props.bell.s.down=true;wake('bell');});
['pointerup','pointercancel','pointerleave'].forEach(function(n){bell.addEventListener(n,function(){props.bell.s.down=false;wake('bell');});});
bell.addEventListener('click',function(e){if(e.detail===0){props.bell.s.down=true;wake('bell');setTimeout(function(){props.bell.s.down=false;wake('bell');},90);}ring();});
/* one silent dip after a moment, so it is clear that this can be pressed */
var rang=false;bell.addEventListener('pointerdown',function(){rang=true;});if(!calm)setTimeout(function(){if(rang||W.scrollY>80)return;props.bell.s.down=true;wake('bell');setTimeout(function(){props.bell.s.down=false;wake('bell');},190);},2800);
/* a small brass bell, made of four sines and a click */
var ac=null,sound=true;
function ding(){if(!sound)return;try{
  ac=ac||new (W.AudioContext||W.webkitAudioContext)();if(ac.state==='suspended')ac.resume();var t=ac.currentTime+.004,m=ac.createGain();m.gain.value=.11;m.connect(ac.destination);
  [[1960,1,1.5],[1964.5,.7,1.35],[5290,.42,.62],[9870,.2,.24]].forEach(function(p){var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=p[0];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p[1],t+.002);g.gain.exponentialRampToValueAtTime(.0004,t+p[2]);o.connect(g);g.connect(m);o.start(t);o.stop(t+p[2]+.05);});
  var b=ac.createBuffer(1,600,ac.sampleRate),d=b.getChannelData(0);for(var i=0;i<600;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/600,3);var n=ac.createBufferSource(),ng=ac.createGain();ng.gain.value=.5;n.buffer=b;n.connect(ng);ng.connect(m);n.start(t);
}catch(e){}}
var snd=$('#snd');snd.addEventListener('click',function(){sound=!sound;snd.setAttribute('aria-pressed',String(sound));});

/* ================= how it works: four pictures that turn by themselves ================= */
/* seen(el, fn, part): tells when a part of the page comes into view and when it leaves */
function seen(el,fn,part){if(!el)return;if(!('IntersectionObserver' in W)){fn(true);return;}new IntersectionObserver(function(es){es.forEach(function(e){fn(e.isIntersecting&&e.intersectionRatio>=(part||.01)*.98);});},{threshold:[0,part||.01]}).observe(el);}
function marks(el,q){$$('[data-at]',el).forEach(function(n){var on=q>=+n.getAttribute('data-at');if(on!==n._on){n._on=on;n.classList.toggle('now',on);}});}
var how=$('#how'),stage=$('.stage',how),frs=$$('.fr',how),s1=$('#sw1'),s2=$('#sw2'),steps=$$('.prog [data-s]',how),pause=$('#pause'),tap=$('#tap'),tapb=$('.big',tap),tapa=$$('.five i',tap);
var DUR=[4600,4300,4700,5400],cur=0,el=0,run=!calm,inView=false,sweep=null,rs=0,ls=0,NO='polygon(0 0,0 0,0 0)';
function play1(i,q){
  marks(frs[i],q);
  if(i===0){var pm=props.mic,y=Math.sin(q*9)*.22;if(Math.abs((pm.s.yaw||0)-y)>.03){pm.s.yaw=y;wake('mic');}}
  if(i===1){var n=q<.06?-1:Math.min(3,Math.floor((q-.06)/.19)),pr=props.robot,lk=n<0?null:[-1,[-.62,-.2,.22,.62][n]];if(String(pr.s.look)!==String(lk)){pr.s.look=lk;wake('robot');}}
  if(i===3){var c=q>=.14&&q<.58,w=q>=.58?'Sent.':'Send';if(tapb.textContent!==w){tapb.textContent=w;if(q>=.58)stamp(tapb);}tap.classList.toggle('down',q>=.10&&q<.14);tap.classList.toggle('count',c);tap.classList.toggle('gone',q>=.58);tapa.forEach(function(a,k){a.classList.toggle('on',q>=.58||k<5-Math.floor((q-.14)/.088));});}
}
function put(i){cur=i;frs.forEach(function(f,k){f.classList.toggle('show',k===i);f.style.zIndex=1;f.style.clipPath='none';});s1.style.clipPath=s2.style.clipPath=NO;}
function bars(){steps.forEach(function(b,k){var c=sweep?sweep.to:cur,p=k<c?1:k>c?0:sweep?0:calm?1:clamp(el/DUR[cur],0,1);b.classList.toggle('past',k<c);b.classList.toggle('cur',k===c);b.style.setProperty('--p',p===1?'101%':p===0?'-40%':(p*100-3).toFixed(1)+'%');if(k===c)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});}
function turn(i){
  if(calm){put(i);play1(i,1);bars();return;}
  if(sweep||i===cur){if(!sweep){el=0;play1(cur,-1);}return;}
  sweep={to:i,t:0};var f=frs[i],g=f.classList.contains('g');play1(i,-1);f.style.clipPath=NO;f.style.zIndex=9;f.classList.add('show');s1.style.zIndex=s2.style.zIndex=8;s1.style.background=g?'#FFCF33':'#0A0A0A';s2.style.background=g?'#0A0A0A':'#FFCF33';
}
function loop(n){rs=0;var d=ls?Math.min(80,n-ls):16;ls=n;
  if(sweep){sweep.t+=d;var u=ease(sweep.t/640),w=stage.offsetWidth,H=stage.offsetHeight,tip=H/2/1.28,s=Math.max(80,w*.12),e=-tip-20+u*(w+tip+2*s+40);
    cut(s1,e,w,H);cut(s2,e-s,w,H);s2.style.zIndex=8.5|0;cut(frs[sweep.to],e-2*s,w,H);if(sweep.t>=640){put(sweep.to);el=0;sweep=null;}}
  else if(run){el+=d;play1(cur,el/DUR[cur]);if(el>=DUR[cur])turn((cur+1)%frs.length);}
  bars();if(inView&&(run||sweep))rs=requestAnimationFrame(loop);else ls=0;}
function go(){if(!rs&&inView&&!calm)rs=requestAnimationFrame(loop);}
put(0);if(calm)play1(0,1);bars();
steps.forEach(function(b){b.addEventListener('click',function(){turn(+b.getAttribute('data-s'));go();});});
/* the same for the small films below: one press stops them all, and the next one starts them again */
var still=false,halts=$$('.halt');
halts.forEach(function(b){b.addEventListener('click',function(){still=!still;R.classList.toggle('still',still);halts.forEach(function(x){x.setAttribute('aria-pressed',String(still));x.setAttribute('aria-label',still?'Play the moving pictures':'Pause the moving pictures');});if(still){clearInterval(tt);clearTimeout(tt);ta.textContent=TELL[ti][1];}else{if(nv&&!nr)nr=requestAnimationFrame(nightGo);if(tv)tt=setTimeout(tellNext,600);}});});
pause.addEventListener('click',function(){run=!run;pause.setAttribute('aria-pressed',String(!run));pause.setAttribute('aria-label',run?'Pause':'Play');if(!run&&!sweep)play1(cur,1);go();});
seen(how,function(v){inView=v;go();},.3);

/* ================= the small films below ================= */
/* they only run while they can be seen */
['#flow','#p-phone','#p-meet','#steps3'].forEach(function(q){var e=$(q);if(!calm)seen(e,function(v){e.classList.toggle('run',v);},.2);});
var wv=$('.wave');for(var wi=0;wi<27;wi++){var bar=D.createElement('i');bar.style.animationDelay=(-(wi*.37%1.1)).toFixed(2)+'s';bar.style.height=(7+Math.abs(Math.sin(wi*.9))*9).toFixed(1)+'%';if(calm)bar.style.transform='scaleY('+(1+Math.abs(Math.sin(wi*1.7))*4.4).toFixed(1)+')';wv.appendChild(bar);}
/* the night: the clock runs, then the ground turns gold */
var night=$('#night'),dawn=$('#dawn'),clock=$('#clock'),nv=false,nt0=0,nr=0,nlast=-1;
function nightAt(ms){
  var p=clamp(ms/5200,0,1),m=Math.round(1428+462*p)%1440,w=night.offsetWidth,H=night.offsetHeight,tip=H/2/1.28,u=ease((ms-5400)/620),b=ease((ms-9800)/620);
  if(m!==nlast){nlast=m;clock.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
  cut(dawn,-tip-20+u*(w+tip+40),w,H);if(b>0){var e=-tip-20+b*(w+tip+40),t=tip;dawn.style.clipPath=b>=1?NO:'polygon('+e+'px 0,'+(w+9)+'px 0,'+(w+9)+'px 100%,'+e+'px 100%,'+(e+t)+'px 50%)';}
  var day=u>.55&&b<.45;night.classList.toggle('day',day);if(day!==!!props.robot2.s.sleep){props.robot2.s.sleep=day;wake('robot2');}
}
function nightGo(n){nr=0;if(!nv||still){nt0=0;return;}nt0=nt0||n;var ms=n-nt0;if(ms>10600){nt0=n;ms=0;}nightAt(ms);nr=requestAnimationFrame(nightGo);}
if(!calm)seen(night,function(v){nv=v;nt0=0;if(v&&!nr)nr=requestAnimationFrame(nightGo);},.3);
/* tell it what to change */
var TELL=[['Shorter.','Hi Marco, 12 metres it is. Contract before Friday?'],['Warmer.','Hi Marco, thank you for being so quick. We love the 12 metre stage. Could you send the contract before Friday?'],['In Italian.','Ciao Marco, prendiamo il palco da 12 metri. Il contratto prima di venerdì?'],['Ask for a better price.','Hi Marco, we take the 12 metres. Can you do 5 percent less?']],tq=$('#tellq'),ta=$('#tella'),ti=0,tt=0,tv=false;
function tellNext(){ti=(ti+1)%TELL.length;tq.textContent=TELL[ti][0];stamp(tq);var w=TELL[ti][1].split(' '),k=0;ta.textContent='';clearInterval(tt);tt=setInterval(function(){k+=2;ta.textContent=w.slice(0,k).join(' ');if(k>=w.length){clearInterval(tt);tt=setTimeout(tellNext,2300);}},110);}
if(!calm)seen($('#p-tell'),function(v){tv=v;clearInterval(tt);clearTimeout(tt);if(v&&!still)tt=setTimeout(tellNext,1500);else ta.textContent=TELL[ti][1];},.3);
/* the last day of Microsoft To Do is 30 June 2027 */
(function(){var n=Math.ceil((new Date(2027,5,30,23,59,59)-new Date())/864e5)-1,d=$('#days'),t=$('#dayst');if(n<1)return;d.textContent=n;t.textContent=(n===1?'day':'days')+' left for Microsoft To Do.';if(calm)return;
  seen(d,function(v){if(!v||d._r)return;d._r=1;var k=0;(function go(){k++;d.textContent=Math.round(n+Math.pow(1-k/16,2)*220);if(k<16)setTimeout(go,60);else{d.textContent=n;stamp(d);}})();},.6);})();

var five=$$('.bar .five i'),links=$$('.bar nav a'),secs=links.map(function(a){return $(a.getAttribute('href'));}),sr=0;
function onBar(){var y=W.scrollY,f=y/Math.max(1,R.scrollHeight-W.innerHeight),n=y<40?0:Math.min(5,1+Math.floor(f*5));five.forEach(function(i,k){i.classList.toggle('on',k<n);});
  var c=-1;secs.forEach(function(s,k){var r=s.getBoundingClientRect();if(r.top<W.innerHeight*.45&&r.bottom>W.innerHeight*.3)c=k;});links.forEach(function(a,k){a.classList.toggle('on',k===c);if(k===c)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});}
function onScroll(){if(sr)return;sr=requestAnimationFrame(function(){sr=0;onBar();});}
W.addEventListener('scroll',onScroll,{passive:true});onScroll();if(D.fonts&&D.fonts.ready)D.fonts.ready.then(onScroll);

/* ================= the real app ================= */
var fr=$('#app'),dev=$('#device'),sheet=$('#sheet');
function small(){return W.innerWidth<=760;}
function load(){if(!fr.src)fr.src=fr.getAttribute('data-src');}
if('IntersectionObserver' in W)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){load();o.disconnect();}},{rootMargin:'900px 0px'}).observe(dev);
function demo(f,go){var t=0;(function w(){var n=null;try{n=f.contentWindow&&f.contentWindow.NUDEMO&&f.contentWindow.NU&&f.contentWindow.document.querySelector('.add,.fab,nav')?f.contentWindow.NUDEMO:null;}catch(e){}if(n)go(n);else if(t++<80)setTimeout(w,100);})();}
/* the app shows itself once, as soon as most of it can be seen. The first touch takes over. */
var touched=false,shown=false,hand=$('#hand');
function stopTour(f){try{f.contentWindow.NUDEMO.stop();}catch(e){}}
if(!calm)seen(dev,function(v){if(!v||shown||touched)return;shown=true;load();setTimeout(function(){demo(fr,function(n){if(touched||!n.tour)return;hand.hidden=false;n.tour();});},700);},.55);
W.addEventListener('message',function(e){if(e.source!==fr.contentWindow||!e.data)return;if(e.data.nuDemo==='taken'){hand.hidden=true;touched=true;}if(e.data.nuDemo==='shown')hand.textContent='Your turn. Press something.';});
$$('[data-cue]').forEach(function(b){b.addEventListener('click',function(){touched=true;hand.hidden=true;stopTour(fr);load();var r=dev.getBoundingClientRect();if(r.bottom>W.innerHeight+4||r.top<60)$('.cues').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});var c=b.getAttribute('data-cue');setTimeout(function(){demo(fr,function(n){if(c==='tell')n.tell('Make it shorter');else n[c]();});},450);});});
var back=null;
function openSheet(){touched=true;stopTour(fr);sheet.innerHTML='<div class="top"><button type="button" data-x>Close</button><button type="button" data-say>Speak a task</button></div><iframe title="NEXT Up, a demo with invented people" src="demo/"></iframe>';sheet.hidden=false;R.style.overflow='hidden';back=D.activeElement;history.scrollRestoration='manual';history.pushState({sheet:1},'');
  $('[data-x]',sheet).addEventListener('click',function(){history.back();});$('[data-say]',sheet).addEventListener('click',function(){demo($('iframe',sheet),function(n){n.say();});});$('[data-x]',sheet).focus();}
function shutSheet(){if(sheet.hidden)return;sheet.hidden=true;sheet.innerHTML='';R.style.overflow='';if(back)back.focus({preventScroll:true});setTimeout(function(){history.scrollRestoration='auto';},0);}
$('#curtain').addEventListener('click',openSheet);W.addEventListener('popstate',shutSheet);W.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sheet.hidden){e.stopPropagation();history.back();}},true);
/* while something lies on top, the keyboard stays there */
D.addEventListener('focusin',function(e){if(!sheet.hidden&&!sheet.contains(e.target)){var x=$('[data-x]',sheet);if(x)x.focus();}});

/* ================= the list that shrinks ================= */
/* it presses its own buttons until somebody else does */
var rows=$('#rows'),ALL=rows.innerHTML,left=$('#left'),zero=$('#zero'),rsay=$('#rowsay'),auto=!calm,rt=0,rin=false;
function count(){var n=$$('li:not([data-gone])',rows).length;left.textContent=n;left.classList.toggle('many',n>5);stamp(left);return n;}
function finish(b,byHand){var li=b.closest('li');if(!li||li.hasAttribute('data-gone'))return;li.setAttribute('data-gone','');b.classList.add('hit');b.textContent=b.getAttribute('data-r');stamp(b);if(byHand)rsay.textContent=b.getAttribute('data-r');
  setTimeout(function(){li.classList.add('off');var n=count();setTimeout(function(){var nx=li.nextElementSibling;li.remove();if(byHand){var f=nx&&$('.pill',nx)||$('.pill',rows);if(f)f.focus({preventScroll:true});}if(!n){rows.hidden=true;zero.hidden=false;stamp($('b',zero));if(byHand)$('#again').focus({preventScroll:true});}},calm?0:350);},calm?0:560);}
function auto1(){clearTimeout(rt);if(!auto||!rin)return;var b=$('li:not([data-gone]) .pill',rows);if(!b)return;finish(b);rt=setTimeout(auto1,1150);}
rows.addEventListener('click',function(e){var b=e.target.closest('.pill');if(!b)return;auto=false;clearTimeout(rt);finish(b,true);});
$('#again').addEventListener('click',function(){rows.innerHTML=ALL;rows.hidden=false;zero.hidden=true;left.textContent='8';left.classList.add('many');stamp(left);auto=!calm;$('.pill',rows).focus({preventScroll:true});clearTimeout(rt);rt=setTimeout(auto1,1500);});
seen(rows,function(v){rin=v;clearTimeout(rt);if(v)rt=setTimeout(auto1,1200);},.6);
var send=$('#send'),cd=$('#cd'),und=$('#undone'),ct=0;
function rest(t){und.textContent=t;stamp(und);cd.hidden=true;setTimeout(function(){und.textContent='';send.hidden=false;},2600);}
send.addEventListener('click',function(){send.hidden=true;cd.hidden=false;var a=$$('i',cd),n=5;a.forEach(function(i){i.classList.add('on');});$('#unsend').focus({preventScroll:true});ct=setInterval(function(){a[--n].classList.remove('on');if(!n){clearInterval(ct);rest('Sent.');}},1000);});
$('#unsend').addEventListener('click',function(){clearInterval(ct);rest('Stopped. Nothing went out.');});
var sw=$('#switch');sw.addEventListener('click',function(){var off=props['switch'].s.off=!props['switch'].s.off;sw.setAttribute('aria-pressed',String(!off));var t=$('#swtext');t.textContent=off?'Claude is off here. Your list still works.':'And it is back.';stamp(t);wake('switch');});
var copy=$('#copy');copy.addEventListener('click',function(){var q=$('#prompt'),t=q.textContent;function ok(){copy.textContent='Copied';setTimeout(function(){copy.textContent='Copy the words';},1800);}function no(){var r=D.createRange();r.selectNodeContents(q);var s=getSelection();s.removeAllRanges();s.addRange(r);}try{navigator.clipboard.writeText(t).then(ok,no);}catch(e){no();}});

/* ================= the way to the download ================= */
/* the big button gives the file and shows what to do with it */
$$('[data-get]').forEach(function(a){a.addEventListener('click',function(){setTimeout(function(){$('#step2').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});},350);});});
$$('[data-copyid]').forEach(function(b){var was=b.textContent;b.addEventListener('click',function(){var n=D.getElementById(b.getAttribute('data-copyid'));function say(w){b.textContent=w;setTimeout(function(){b.textContent=was;},1800);}try{navigator.clipboard.writeText(n.textContent).then(function(){say('Copied');},function(){say('Copying is blocked here');});}catch(e){say('Copying is blocked here');}});});
$$('[data-open]').forEach(function(a){a.addEventListener('click',function(){D.getElementById(a.getAttribute('data-open')).open=true;});});
/* on a phone: the link goes to the computer with the phone's own share sheet. We ask for no address. */
var tomac=$('#tomac');if(tomac)tomac.addEventListener('click',function(){
  var u='https://pierreobv.github.io/next-up/?utm_source=phone#get',t='NEXT Up, to install on my computer';
  function mail(){location.href='mailto:?subject='+encodeURIComponent(t)+'&body='+encodeURIComponent('Open this on your computer: '+u);}
  if(!navigator.share)return mail();
  try{navigator.share({title:t,url:u}).then(function(){tomac.textContent='Now open it there';},function(e){if(!e||e.name!=='AbortError')mail();});}catch(e){mail();}
});
function hop(){var d=location.hash&&D.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS')d.open=true;}hop();window.addEventListener('hashchange',hop);
})();
