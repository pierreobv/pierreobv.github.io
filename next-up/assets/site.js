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
  'switch':{w:520,o:{shape:'switch',per:8.5,lw:2.4,ground:0,A:[.26,0,0,0],cam:{ro:[1.9,.9,11],ta:[0,0,0],fov:.225,near:7,far:15}}},
  coin:{w:620,o:{shape:'coin',per:8,lw:2.4,ground:1,A:[0,-.1,0,0],cam:{ro:[0,.2,9],ta:[0,0,0],fov:.25,near:6,far:12}}}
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
  'switch':function(p){var A=p.ink.A,s=p.s,t=s.off?-.26:.26,q=rel(p),go=lit(p);s.v=(s.v||0)*.45+(t-A[0])*.62;A[0]+=s.v;if(near(A[0],t,.003)&&Math.abs(s.v)<.003)A[0]=t;else go=true;go=to(A,1,q?q[0]*.24:0,.3)||go;return go;},
  coin:function(p){var A=p.ink.A,s=p.s,q=rel(p),go=lit(p);
    if(s.k!=null){var n=15,t=++s.k/n;A[0]=s.from+(s.turn)*t;A[2]=Math.sin(Math.PI*Math.min(1,t))*.42;A[1]=-.1+.5*Math.sin(t*Math.PI);if(s.k>=n){s.k=null;A[0]=0;A[2]=0;s.done&&s.done();}return true;}
    go=to(A,1,-.1+(q?q[0]*.42:0),.3)||go;go=to(A,0,q?q[1]*.3:0,.3)||go;return go;}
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

/* ================= the film ================= */
var movie=$('#movie'),poster=$('#poster');movie.controls=false;
function play(){movie.controls=true;var p=movie.play();if(p&&p.catch)p.catch(function(){});
  if(calm){poster.hidden=true;return;}
  var w=poster.offsetWidth,h=poster.offsetHeight,t=h/2/1.28,t0=0;
  (function go(n){t0=t0||n;var u=ease((n-t0)/420),e=-t+u*(w+t+10);poster.style.clipPath='polygon('+e+'px 0,'+(w+t)+'px 0,'+(w+t)+'px 100%,'+e+'px 100%,'+(e+t)+'px 50%)';if(u<1)requestAnimationFrame(go);else{poster.hidden=true;poster.style.clipPath='';}})(performance.now());
  movie.focus({preventScroll:true});}
poster.addEventListener('click',play);
movie.addEventListener('ended',function(){if(D.fullscreenElement&&D.exitFullscreen)D.exitFullscreen();movie.controls=false;poster.hidden=false;});
$$('[data-play]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();$('#screen').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});history.replaceState(null,'','#film');setTimeout(play,calm?0:520);});});

/* ================= the story, turned by the scroll wheel ================= */
var story=$('#how'),stage=$('.stage',story),frs=$$('.fr',story),s1=$('#sw1'),s2=$('#sw2'),walls=$$('.wall p'),WI=.44,TOT=frs.length+(frs.length-1)*WI;
frs.forEach(function(f,i){f.style.zIndex=i*2;});
function marks(el,q){$$('[data-at]',el).forEach(function(n){var on=q>=+n.getAttribute('data-at');if(on!==n._on){n._on=on;n.classList.toggle('now',on);}});}
function onStory(){
  var r=story.getBoundingClientRect(),H=stage.offsetHeight,w=stage.offsetWidth;if(r.bottom<-H||r.top>H*2)return;
  var T=clamp(-r.top/(r.height-H),0,1)*TOT,lead=clamp(1-r.top/H,0,1),tip=H/2/1.28,s=Math.max(80,w*.12),act=0;
  frs.forEach(function(f,i){
    var a=i*(1+WI),q=T-a,u=i?ease((T-(a-WI))/WI):1;
    if(i){var e=-tip-20+u*(w+tip+2*s+40);
      if(u>0&&u<1){s1.style.zIndex=s2.style.zIndex=i*2-1;s1.style.background=f.classList.contains('g')?'#FFCF33':'#0A0A0A';s2.style.background=f.classList.contains('g')?'#0A0A0A':'#FFCF33';cut(s1,e,w,H);cut(s2,e-s,w,H);act=1;}
      cut(f,e-2*s,w,H);f.style.pointerEvents=u<.6?'none':'';}
    marks(f,q);
  });
  if(!act)s1.style.clipPath=s2.style.clipPath='polygon(0 0,0 0,0 0)';
  walls.forEach(function(p,i){var m=(lead*.6+Math.min(T,1.5))*w*(.075+i%3*.018);p.style.setProperty('--x',(i%2?-w*.30+m-i*9:w*.048-m*.55-(i?i*17:0)).toFixed(1));});
  var q3=T-2*(1+WI),n=q3<.1?-1:q3<.28?0:q3<.46?1:q3<.64?2:3,pr=props.robot,lk=n<0?null:[-1,[-.62,-.2,.22,.62][n]];if(String(pr.s.look)!==String(lk)){pr.s.look=lk;wake('robot');}
  var pm=props.mic,y=clamp(T-(1+WI),-.3,1)*.5-.2;if(Math.abs((pm.s.yaw||0)-y)>.02){pm.s.yaw=y;wake('mic');}
}
/* the night: the clock runs while you scroll, then the ground turns gold */
var night=$('#night'),nst=$('.stage',night),dawn=$('#dawn'),clock=$('#clock');
function onNight(){
  var r=night.getBoundingClientRect(),H=nst.offsetHeight,w=nst.offsetWidth;if(r.bottom<-H||r.top>H*2)return;
  var p=clamp(-r.top/(r.height-H),0,1),m=Math.round(1428+462*clamp(p/.74,0,1))%1440;clock.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  marks($('.nt.k',night),p);
  var u=ease((p-.76)/.13),tip=H/2/1.28;cut(dawn,-tip-20+u*(w+tip+40),w,H);
  var z=u>.62;if(z!==!!props.robot2.s.sleep){props.robot2.s.sleep=z;wake('robot2');}
}
var five=$$('.bar .five i'),links=$$('.bar nav a'),secs=links.map(function(a){return $(a.getAttribute('href'));}),sr=0;
function onBar(){var y=W.scrollY,f=y/Math.max(1,R.scrollHeight-W.innerHeight),n=y<40?0:Math.min(5,1+Math.floor(f*5));five.forEach(function(i,k){i.classList.toggle('on',k<n);});
  var c=-1;secs.forEach(function(s,k){var r=s.getBoundingClientRect();if(r.top<W.innerHeight*.45&&r.bottom>W.innerHeight*.3)c=k;});links.forEach(function(a,k){a.classList.toggle('on',k===c);if(k===c)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});}
function onScroll(){if(sr)return;sr=requestAnimationFrame(function(){sr=0;onBar();if(!calm){onStory();onNight();}});}
if(calm)$$('[data-at]').forEach(function(n){n.classList.add('now');});
W.addEventListener('scroll',onScroll,{passive:true});onScroll();if(D.fonts&&D.fonts.ready)D.fonts.ready.then(onScroll);

/* ================= the real app ================= */
var fr=$('#app'),dev=$('#device'),sheet=$('#sheet');
function small(){return W.innerWidth<=760;}
function load(){if(!fr.src)fr.src=fr.getAttribute('data-src');}
if('IntersectionObserver' in W)new IntersectionObserver(function(es,o){if(es[0].isIntersecting&&!small()){load();o.disconnect();}},{rootMargin:'900px 0px'}).observe(dev);
function demo(f,go){var t=0;(function w(){var n=null;try{n=f.contentWindow&&f.contentWindow.NUDEMO&&f.contentWindow.NU&&f.contentWindow.document.querySelector('.add,.fab,nav')?f.contentWindow.NUDEMO:null;}catch(e){}if(n)go(n);else if(t++<80)setTimeout(w,100);})();}
$$('[data-cue]').forEach(function(b){b.addEventListener('click',function(){load();var r=dev.getBoundingClientRect();if(r.bottom>W.innerHeight+4||r.top<60)$('.cues').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});var c=b.getAttribute('data-cue');setTimeout(function(){demo(fr,function(n){if(c==='tell')n.tell('Make it shorter');else n[c]();});},450);});});
var back=null;
function openSheet(){sheet.innerHTML='<div class="top"><button type="button" data-x>Close</button><button type="button" data-say>Say the note from the film</button></div><iframe title="NEXT Up, a demo with invented people" src="demo/"></iframe>';sheet.hidden=false;R.style.overflow='hidden';back=D.activeElement;history.pushState({sheet:1},'');
  $('[data-x]',sheet).addEventListener('click',function(){history.back();});$('[data-say]',sheet).addEventListener('click',function(){demo($('iframe',sheet),function(n){n.say();});});$('[data-x]',sheet).focus();}
function shutSheet(){if(sheet.hidden)return;sheet.hidden=true;sheet.innerHTML='';R.style.overflow='';if(back)back.focus({preventScroll:true});}
$('#curtain').addEventListener('click',openSheet);W.addEventListener('popstate',shutSheet);D.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sheet.hidden)history.back();});

/* ================= buttons that finish things ================= */
var rows=$('#rows'),left=$$('li',rows).length;
rows.addEventListener('click',function(e){var b=e.target.closest('.pill');if(!b)return;var d=b.parentNode,s=D.createElement('strong');s.textContent=b.getAttribute('data-r');s.setAttribute('role','status');s.tabIndex=-1;d.innerHTML='';d.appendChild(s);stamp(s);s.focus({preventScroll:true});
  if(!--left){var li=D.createElement('li');li.innerHTML='<p><b>Eight tasks, and nothing left.</b><span>That is the whole idea.</span></p>';rows.appendChild(li);stamp($('b',li));}});
var send=$('#send'),cd=$('#cd'),und=$('#undone'),ct=0;
function rest(t){und.textContent=t;stamp(und);cd.hidden=true;setTimeout(function(){und.textContent='';send.hidden=false;},2600);}
send.addEventListener('click',function(){send.hidden=true;cd.hidden=false;var a=$$('i',cd),n=5;a.forEach(function(i){i.classList.add('on');});$('#unsend').focus({preventScroll:true});ct=setInterval(function(){a[--n].classList.remove('on');if(!n){clearInterval(ct);rest('Sent.');}},1000);});
$('#unsend').addEventListener('click',function(){clearInterval(ct);rest('Stopped. Nothing went out.');});
var sw=$('#switch');sw.addEventListener('click',function(){var off=props['switch'].s.off=!props['switch'].s.off;sw.setAttribute('aria-pressed',String(!off));var t=$('#swtext');t.textContent=off?'Claude is off here. Your list still works.':'And it is back.';stamp(t);wake('switch');});
var TOSS=['Tails. It is also free.','Heads. Still free.','Tails. You can keep trying.','Heads, and still a zero.','It has a zero on both sides.'],tn=0;
$('#coin').addEventListener('click',function(){var p=props.coin,t=$('#toss');function say(){t.textContent=TOSS[tn++%TOSS.length];stamp(t);}
  if(p.s.k!=null)return;if(!p.ink||!p.ink.ready||calm){say();return;}p.s.from=p.ink.A[0];p.s.turn=Math.PI*4-p.ink.A[0];p.s.k=0;p.s.done=say;wake('coin');});
$$('.tab').forEach(function(b){b.addEventListener('click',function(){$$('.tab').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b));});$$('.eur span').forEach(function(s){s.textContent=b.getAttribute('data-bill');});$$('.eur').forEach(stamp);});});
var copy=$('#copy');copy.addEventListener('click',function(){var q=$('#prompt'),t=q.textContent;function ok(){copy.textContent='Copied';setTimeout(function(){copy.textContent='Copy the words';},1800);}function no(){var r=D.createRange();r.selectNodeContents(q);var s=getSelection();s.removeAllRanges();s.addRange(r);}try{navigator.clipboard.writeText(t).then(ok,no);}catch(e){no();}});

/* ================= the way to the download ================= */
/* the big button gives the file and shows what to do with it */
$$('[data-get]').forEach(function(a){a.addEventListener('click',function(){setTimeout(function(){$('#step2').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});},350);});});
$$('[data-copyid]').forEach(function(b){var was=b.textContent;b.addEventListener('click',function(){var n=D.getElementById(b.getAttribute('data-copyid'));function say(w){b.textContent=w;setTimeout(function(){b.textContent=was;},1800);}try{navigator.clipboard.writeText(n.textContent).then(function(){say('Copied');},function(){say('Copying is blocked here');});}catch(e){say('Copying is blocked here');}});});
$$('[data-open]').forEach(function(a){a.addEventListener('click',function(){D.getElementById(a.getAttribute('data-open')).open=true;});});
/* on a phone: the link goes to the computer with the phone's own share sheet. We ask for no address. */
var tomac=$('#tomac');if(tomac)tomac.addEventListener('click',function(){var u='https://pierreobv.github.io/next-up/#get',t='NEXT Up, to install on my computer';if(navigator.share)navigator.share({title:t,url:u}).catch(function(){});else location.href='mailto:?subject='+encodeURIComponent(t)+'&body='+encodeURIComponent('Open this on your computer: '+u);});
function hop(){var d=location.hash&&D.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS')d.open=true;}hop();window.addEventListener('hashchange',hop);
})();
