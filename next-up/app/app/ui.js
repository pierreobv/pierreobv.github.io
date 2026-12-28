/* NEXT Up, version 15. The screen. Every page is a table: one line per thing, the same facts in the same place.
   A line shows what is known (who, which list, which day, how old) and one button for the next step. What Claude wrote
   about a task stands in the task, never on the list. */
(function(){
'use strict';
var NU=window.NU,S=NU.S,P=window.htmPreact,html=P.html,useState=P.useState,useRef=P.useRef,useEffect=P.useEffect,useLayoutEffect=P.useLayoutEffect;
var dict=null,assets=null,dl=null,desk=null;
S.sort=null;try{S.sort=JSON.parse(NU.ls('nu15.sort')||'null');}catch(e){}
S.fold={};try{S.fold=JSON.parse(NU.ls('nu14.fold')||'{}');}catch(e){}
S.cap=NU.ls('nu14.cap')||'';S.sound=NU.ls('nextup.sound')!=='0';
S.fin={};S.pop=null;S.lp=null;S.sheet=false;S.reader=null;S.kb=null;S.drag=null;S.listening=false;S.cur=null;

/* ---------- icons ---------- */
var IC={plus:'M12 5v14M5 12h14',mic:'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11.5a6 6 0 0 0 12 0M12 17.5V21',find:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',check:'M5 12.5l4.5 4.5L19 7.5',x:'M6 6l12 12M18 6L6 18',star:'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.700l5.600-.7z',cal:'M5 6.500h14v13H5zM5 10.500h14M8.500 4v4M15.500 4v4',list:'M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01',bulb:'M9.500 18h5M10.500 21h3M12 3a6 6 0 0 0-3.600 10.800c.7.600 1.100 1.300 1.100 2.200h5c0-.9.400-1.600 1.100-2.200A6 6 0 0 0 12 3z',done:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.500 12.300l2.500 2.500 4.600-5',gear:'M12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM19 12c0-.5 0-.9-.1-1.300l2-1.500-2-3.400-2.300 1a7 7 0 0 0-2.300-1.300L14 3h-4l-.3 2.500a7 7 0 0 0-2.300 1.300l-2.300-1-2 3.400 2 1.500a7 7 0 0 0 0 2.600l-2 1.500 2 3.400 2.300-1a7 7 0 0 0 2.300 1.300L10 21h4l.3-2.500a7 7 0 0 0 2.300-1.300l2.300 1 2-3.400-2-1.500c.1-.4.1-.800.1-1.300z',up:'M12 19V5.500M6 11l6-6 6 6',down:'M7 10l5 5 5-5',dots:'M5.500 12h.01M12 12h.01M18.500 12h.01',clip:'M19 11.500l-7.200 7.200a4.600 4.600 0 0 1-6.500-6.500l7.500-7.500a3 3 0 0 1 4.300 4.300l-7.500 7.500a1.500 1.500 0 0 1-2.200-2.200l6.700-6.600',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.500V12l3 2',back:'M15 5.500L8.500 12l6.500 6.500',meet:'M4 7h11v10H4zM15 10.500l5-3v9l-5-3',grid:'M5 5h5.500v5.500H5zM13.500 5H19v5.500h-5.500zM5 13.500h5.500V19H5zM13.500 13.500H19V19h-5.500z',file:'M7 3.500h7l4 4V20.500H7zM14 3.500v4h4',stop:'M8 8h8v8H8z',news:'M7 9.5a2.5 2.5 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM7 9.5v5M7 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM13 7h7M13 17h7',mail:'M4 6.500h16v11H4zM4.500 7l7.500 6 7.500-6',teams:'M5 5.500h14v10h-8l-4 3.500v-3.500H5zM9 9.300h6M9 12h4',whatsapp:'M12 4a8 8 0 0 0-6.900 12L4 20l4.100-1.100A8 8 0 1 0 12 4zM9.300 9c0 3 2.700 5.700 5.700 5.700',linkedin:'M5 9.500V19M5 5.500h.01M10 19V9.500M10 13.500c0-2.300 1.500-4 4-4s4 1.500 4 4V19',ask:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.700 9.700a2.400 2.400 0 1 1 3.500 2.200c-.8.400-1.200.9-1.200 1.800M12 16.700h.01',out:'M9 5H5v14h14v-4M13 5h6v6M19 5l-8.500 8.500',play:'M8 5.500v13l10.500-6.500z',edit:'M5 19l.8-3.800L16 5l3 3L8.800 18.200zM14 7l3 3',people:'M9 11.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM3.500 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M16 5.500a3 3 0 0 1 0 5.800M17.500 14.300c1.900.7 3 2.400 3 4.700',bin:'M5 7.500h14M9.500 7.500V5h5v2.500M7 7.500l.9 12h8.200l.9-12M10.500 11v5M13.500 11v5'};
function I(n,s){return html`<svg width=${s||18} height=${s||18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${n==='dots'?3:1.8} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${IC[n]}/></svg>`;}

/* ---------- moving around ---------- */
var ALIAS={latest:'home',today:'home',all:'home',high:'home',ready:'home',ideas:'home',waiting:'home',steer:'home',overview:'lists',projects:'lists',from:'suggestions',claude:'suggestions',notifications:'suggestions',said:'home',setup:'phone'};
function setHash(h){try{if(('#'+h)!==location.hash)history.replaceState(null,'','#'+h);}catch(e){try{location.hash=h;}catch(x){}}}
NU.go=function(v,arg){S.view=v;S.arg=arg||null;S.pop=S.lp=null;S.search=false;S.sheet=false;S.reader=null;S.cur=null;if(narrow())S.sel=null;setHash(v==='p'?'p-'+arg:v==='home'?'':v);NU.watchThread(S.sel);NU.changed();var m=document.getElementById('main');if(m)m.scrollTop=0;};
NU.open=function(id,o){var t0=NU.T(id);if(t0&&t0.claudeAt&&String(t0.seenAt||'')<String(t0.claudeAt))NU.upd('tasks',id,{seenAt:NU.iso()});S.sel=id;S.cur=id;S.pop=S.lp=null;S.search=false;S.sheet=false;S.reader=null;S.toastOpen=false;setHash('t-'+id);NU.watchThread(id);S.laterFor=null;NU.changed();if(o&&o.doc)S.wide=true;};
NU.close=function(){S.sel=null;S.run=null;S.pop=null;S.wide=false;S.reader=null;NU.watchThread(null);setHash(S.view==='p'?'p-'+S.arg:S.view==='home'?'':S.view);NU.changed();};
function route(){
  var h='';try{h=decodeURIComponent((location.hash||'').replace(/^#/,''));}catch(e){}
  if(h.indexOf('t-')===0){S.view=S.view||'home';S.sel=h.slice(2);NU.watchThread(S.sel);}
  else if(h.indexOf('p-')===0){S.view='p';S.arg=h.slice(2);}
  else if(h.indexOf('m-')===0){S.view='meetings';S.mopen=h.slice(2);S.mshow=true;}
  else S.view=ALIAS[h]||(/^(home|suggestions|meetings|lists|done|phone|settings)$/.test(h)?h:'home');
  NU.changed();
}
function narrow(){return window.innerWidth<=760;}

/* ---------- the walk: one ready task after the other ---------- */
NU.walk=function(){var a=NU.ready().map(function(t){return t.id;}),v=sortOn()?visible():null,ix=function(i){i=v.indexOf(i);return i<0?1e6:i;};if(!a.length)return;if(v)a.sort(function(x,y){return ix(x)-ix(y);});S.run={ids:a,i:0,n:a.length};NU.open(a[0]);};
NU.next=function(id){
  var r=S.run;if(!r||r.ids[r.i]!==id)return;
  setTimeout(function(){
    if(S.run!==r||r.ids[r.i]!==id)return;r.i++;
    while(r.i<r.ids.length){var t=NU.T(r.ids[r.i]);if(t&&NU.isOpen(t)&&NU.move(t))break;r.i++;}
    if(r.i>=r.ids.length){S.run=null;NU.close();NU.toast('That was the last one.');return;}
    NU.open(r.ids[r.i]);
  },650);
};

/* ---------- sound and confetti ---------- */
var actx=null;
function calm(){try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
NU.chime=function(){
  if(!S.sound)return;
  try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;actx=actx||new C();if(actx.state==='suspended'&&actx.resume)actx.resume();var t0=actx.currentTime+0.01;
    [[1046.5,0],[1318.5,0.085],[1568,0.17]].forEach(function(n){var o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=n[0];g.gain.setValueAtTime(0.0001,t0+n[1]);g.gain.exponentialRampToValueAtTime(0.09,t0+n[1]+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t0+n[1]+0.42);o.connect(g);g.connect(actx.destination);o.start(t0+n[1]);o.stop(t0+n[1]+0.45);});
  }catch(e){}
};
function burst(el){
  if(!el||calm()||!el.getBoundingClientRect)return;
  var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,box=document.createElement('div'),cols=['#FFCF33','#FFCF33','#FFDF52','#6CC68A','#FFFFFF'];box.className='cfx';box.setAttribute('aria-hidden','true');
  for(var i=0;i<16;i++){var p=document.createElement('i'),a=(Math.PI*2*i/16)+Math.random()*0.35,d=24+Math.random()*34;p.style.left=x+'px';p.style.top=y+'px';p.style.background=cols[i%cols.length];p.style.setProperty('--dx',Math.round(Math.cos(a)*d)+'px');p.style.setProperty('--dy',Math.round(Math.sin(a)*d-10)+'px');p.style.setProperty('--r',Math.round(Math.random()*540-270)+'deg');if(i%3===0)p.style.borderRadius='50%';box.appendChild(p);}
  document.body.appendChild(box);setTimeout(function(){box.remove();},1000);
}
function tick(id,el){
  if(S.fin[id])return;S.fin[id]=1;NU.chime();burst(el);NU.changed();
  setTimeout(function(){delete S.fin[id];if(S.sel===id&&!S.run)NU.close();NU.finish(id);if(S.run)NU.next(id);},calm()?0:430);
}

/* ---------- one odd piece never takes the page down ---------- */
class Safe extends P.Component{
  componentDidCatch(e){console.error('NEXT Up',e);if(S.sort)setSort(null);this.setState({e:true});}
  componentDidUpdate(q){if(this.state.e&&q.v!==this.props.v)this.setState({e:false});}
  render(p,s){return s.e?(p.alt||null):p.children;}
}

/* ---------- small parts ---------- */
function cx(){return Array.prototype.filter.call(arguments,Boolean).join(' ');}
function listName(id){var p=NU.P(id);return p?p.name:'';}
function Emo(p){return html`<span class="emo" aria-hidden="true">${p.p&&p.p.icon?p.p.icon:html`<i class="dot"></i>`}</span>`;}
/* The people the user deals with, by first name: from the user's meetings and from the steps already prepared. */
var NOTNAME=/^(will|mark|may|art|grant|rich|chase|bill|hope|grace|joy|faith|summer|april|june|august|dawn|miles|case|page|price|rose|sky|event|meeting|sales|team|speaker|guest|unknown)$/i,ISNAME=/^\p{Lu}[\p{L}'’-]+(?: +(?:\p{Lu}[\p{L}'’.-]*|de|den|der|van|von|da|di|la|el|al))*$/u,known={t:0,m:null};
function people(){
  if(known.m&&Date.now()-known.t<4000)return known.m;var m={};
  function add(n){n=String(n||'').replace(/\s+/g,' ').trim();if(!ISNAME.test(n)||(NU.me.first&&n.toLowerCase().split(' ')[0]===NU.me.first.toLowerCase()))return;var f=n.split(' ')[0];if(f.length<3||NOTNAME.test(f))return;(m[f]=m[f]||{})[n]=1;}
  NU.all('meetings').forEach(function(x){(x.people||[]).forEach(function(q){if(q&&!q.me)add(q.name||q.label);});});
  NU.all('tasks').forEach(function(t){String(t.waitingOn||'').split(/\s*(?:,|&|\band\b)\s*/).forEach(add);var g=(t.move||{}).msg;if(g){add(g.to);(Array.isArray(g.who)?g.who:[]).forEach(function(q){if(q)add(q.n);});}});
  known={t:Date.now(),m:m};return m;
}
/* The people a title names, in the user's own words. Which James the user means is not guessed: the first name stands there as the user wrote it, the whole name only where the user wrote it. */
function named(title){
  title=String(title||'');var m=people(),w=title.match(/\p{L}[\p{L}'’-]*/gu)||[],out=[],q=title.match(/\b(?:[Rr]eply to|[Ss]peak to|[Tt]alk to|[Ww]rite to|[Rr]emind|[Cc]all|[Aa]sk) (\p{Lu}\p{Ll}[\p{L}'’-]* \p{Lu}\p{Ll}[\p{L}'’-]*)/u);
  if(q)out.push(q[1].replace(/['’]s?$/,''));
  w.forEach(function(x,i){x=x.replace(/['’]s?$/,'');var k=Object.prototype.hasOwnProperty.call(m,x)&&Object.keys(m[x]);if(!k)return;var nx=String(w[i+1]||'').replace(/['’]s?$/,''),n=nx&&k.filter(function(y){return y.split(' ')[1]===nx;})[0]?x+' '+nx:x;if(!out.some(function(o){return o===n||o.split(' ')[0]===x;}))out.push(n);});
  return out;
}
/* Who a task is about: the one the next step goes to, or else the one the user waits on, or else the one its title names. */
function whoOf(t){
  try{
    var m=NU.waiting(t)?null:NU.move(t),n='',a=[],x;
    if(m&&m.kind==='message'){x=m.msg;if(x.reply&&x.all!==false&&(x.who||[]).length>1){a=x.who.map(function(q){return q&&q.n;}).filter(Boolean);n=x.to||a[0];if(n&&a.indexOf(n)>=0)return {n:n,more:a.length-1};}n=x.to||x.addr||'';}
    else if(m&&m.kind==='invite')n=m.inv.who||'';
    else if(m&&m.kind==='event')n=m.ev.names||(m.ev.with||[])[0]||'';
    else if(m&&m.kind==='wait')n=m.wait.who||'';
    if(!n)n=t.waitingOn||'';
    a=String(n||'').split(/\s*(?:,|&|\band\b)\s*/).filter(Boolean);if(!a.length)a=named(t.title);
    return a.length?{n:a[0].replace(/@.*$/,''),more:a.length-1}:null;
  }catch(e){return null;}
}
function fn(n){n=String(n||'').trim();return /^\p{Lu}/u.test(n)?n.split(/\s+/)[0]:n;}
/* The whole name where there is room, the first name where there is not. */
function Name(p){var f=fn(p.n),l=String(p.n).trim().slice(f.length);return html`<span class="el">${f}${l?html`<span class="ln2">${l}</span>`:null}</span>`;}
function initials(n){var a=String(n||'').replace(/[^\p{L}\s'-]/gu,' ').trim().split(/\s+/).filter(Boolean);return a.length?(a[0][0]+(a.length>1?a[a.length-1][0]:'')).toUpperCase():'?';}
function Face(p){return html`<span class="av" aria-hidden="true">${initials(p.n)}</span>`;}
function ago(v){var d=NU.dOf(v);return d?Math.max(0,NU.dnum(NU.today())-NU.dnum(d)):0;}
function md(k){var p=String(k||'').split('-');return p[2]?(+p[2])+' '+NU.MON[+p[1]-1]:'';}
/* A day in a table: always the weekday and the date, the year only when it is far off. */
function dm(k){if(!NU.isDate(k))return '';var n=NU.dnum(k)-NU.dnum(NU.today()),p=k.split('-');return n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':(Math.abs(n)<300?NU.WD[new Date(NU.dnum(k)*864e5).getUTCDay()]+' ':'')+(+p[2])+' '+NU.MON[+p[1]-1]+(Math.abs(n)<300?'':' '+p[0]);}
function hh(v){return NU.fmtT(v).split(' ').pop();}
/* The day that counts for a task: when an invitation starts, with its time, the date the user gave, or the last day its words name. */
function dayOf(t,inToday){
  var m=NU.waiting(t)?null:NU.move(t),s=m&&m.kind==='invite'?m.inv.start:'';if(s&&NU.dOf(s))return {k:NU.dOf(s),txt:dm(NU.dOf(s)),tm:hh(s),hot:!!NU.soon(m)};
  if(NU.waiting(t)){var b=NU.backOn(t);return {k:b,txt:dm(b)};}
  var d=NU.dateOf(t);if(d===NU.today()&&inToday)return null;   /* the table is called Today */
  if(d)return {k:d,txt:dm(d),hot:d<NU.today()};
  var c=NU.clock(t);if(c){var q=/T23:59$/.test(c)?c.slice(0,10):NU.dOf(c);return {k:q,txt:dm(q)};}
  return null;
}
function ageOf(t){return NU.waiting(t)?ago(t.waitSince||t.createdAt):ago(t.createdAt);}
/* An invitation that runs into something else is looked at first, not answered from the line. */
function clash(m){return m.kind==='invite'&&/\b(overlap|clash|conflict|collid|double.?book|same time)/i.test(m.say);}
function hm(n){var h=Math.floor(n/60),m=n%60;return (h?h+' h':'')+(h&&m?' ':'')+(m||!h?m+' min':'');}
/* Text that grows with what is in it and saves by itself. */
function Grow(p){
  var ref=useRef(null),st=useState(p.value||''),v=st[0],setV=st[1],foc=useRef(false),tm=useRef(null),last=useRef(p.value||'');
  useEffect(function(){if(!foc.current&&(p.value||'')!==v){setV(p.value||'');last.current=p.value||'';}},[p.value]);
  useLayoutEffect(function(){var e=ref.current;if(!e)return;e.style.height='auto';e.style.height=Math.min(e.scrollHeight+(e.offsetHeight-e.clientHeight),p.max||9999)+'px';});
  function save(x){clearTimeout(tm.current);if(x!==last.current){last.current=x;p.onSave(x);}}
  return html`<textarea ref=${ref} rows=${p.rows||1} class=${p.class} placeholder=${p.placeholder} aria-label=${p.label||p.placeholder} value=${v} spellcheck=${p.spell!==false}
    onFocus=${function(){foc.current=true;}} onBlur=${function(e){foc.current=false;save(e.target.value);}}
    onInput=${function(e){var x=e.target.value;setV(x);if(p.onType)p.onType();if(!p.lazy){clearTimeout(tm.current);tm.current=setTimeout(function(){save(x);},900);}}}
    onKeyDown=${function(e){if(p.single&&e.key==='Enter'){e.preventDefault();e.target.blur();if(p.onEnter)p.onEnter();}if(e.key==='Escape'){e.stopPropagation();if(p.lazy){setV(p.value||'');}e.target.blur();}}}/>`;
}
/* A link says which site it opens, unless it is one of the user's own. A long address is cut behind the site, never inside it. */
function site(u){return NU.homeSite(u)?'':NU.host(u);}
function Lk(p){
  var h=NU.host(p.u),t=p.t,r;if(!NU.url(p.u))return html`<span>${t||p.u}</span>`;
  if(!t){r=new URL(p.u);r=(r.pathname+r.search+r.hash).replace(/\/$/,'');t=h+(h.length+r.length<=60?r:NU.short(r,Math.max(12,60-h.length)));}
  return html`<a class=${p.c} href=${p.u} target="_blank" rel="noopener" title=${p.u}>${t}</a>${p.t&&site(p.u)?html` <span class="ad">${h}</span>`:null}`;
}
/* Simple markdown, drawn as elements. Nothing Claude or a mail wrote is ever treated as code for the page. */
function inline(s){
  var out=[],re=/\*\*([^*]+)\*\*|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|(https:\/\/[^\s<>)\]]+)/g,i=0,m;s=String(s);
  while((m=re.exec(s))){if(m.index>i)out.push(s.slice(i,m.index));if(m[1])out.push(html`<b>${m[1]}</b>`);else{var u=m[3]||m[4].replace(/[.,;:]+$/,''),tail=m[3]?'':m[4].slice(u.length);out.push(html`<${Lk} u=${u} t=${m[2]?NU.short(m[2],60):''}/>`,tail);}i=re.lastIndex;}
  if(i<s.length)out.push(s.slice(i));return out;
}
function Md(p){
  var L=String(p.text||'').replace(/\r/g,'').split('\n'),out=[],i=0,k;
  while(i<L.length){
    var l=L[i].trimEnd(),t=l.trim();
    if(!t){i++;continue;}
    if(/^#{1,6}\s/.test(t)){k=t.match(/^#+/)[0].length;out.push(k===1?html`<h2>${inline(t.replace(/^#+\s*/,''))}</h2>`:k===2?html`<h3>${inline(t.replace(/^#+\s*/,''))}</h3>`:html`<h4>${inline(t.replace(/^#+\s*/,''))}</h4>`);i++;continue;}
    if(/^(-{3,}|\*{3,})$/.test(t)){out.push(html`<hr/>`);i++;continue;}
    if(/^\|/.test(t)){var rows=[];while(i<L.length&&/^\s*\|/.test(L[i])){if(!/^\s*\|[\s:|-]+\|?\s*$/.test(L[i]))rows.push(L[i].trim().replace(/^\||\|$/g,'').split('|').map(function(c){return c.trim();}));i++;}out.push(html`<div class="tw"><table>${rows.map(function(r,n){return html`<tr>${r.map(function(c){return n?html`<td>${inline(c)}</td>`:html`<th>${inline(c)}</th>`;})}</tr>`;})}</table></div>`);continue;}
    if(/^\s*([-*•]|\d+[.)])\s+/.test(l)){var it=[],num=/^\s*\d/.test(l);while(i<L.length&&/^\s*([-*•]|\d+[.)])\s+/.test(L[i])){var sub=/^\s{2,}/.test(L[i]);it.push(html`<li class=${sub?'sub':''}>${inline(L[i].replace(/^\s*([-*•]|\d+[.)])\s+/,''))}</li>`);i++;}out.push(num?html`<ol>${it}</ol>`:html`<ul>${it}</ul>`);continue;}
    var para=[t];i++;while(i<L.length&&L[i].trim()&&!/^\s*([-*•]|\d+[.)])\s+|^#{1,6}\s|^\||^-{3,}$/.test(L[i])){para.push(L[i].trim());i++;}
    out.push(html`<p>${para.map(function(x,n){return [n?html`<br/>`:null,inline(x)];})}</p>`);
}
  return html`<div class="md">${out}</div>`;
}
function save(name,data){
  if(!dl){NU.toast('Saving files is not available in this view.');return;}
  Promise.resolve(dl.save({filename:name,data:data})).catch(function(e){var c=e&&e.code;if(c!=='declined')NU.toast('The file could not be saved'+(c?' ('+c+')':'')+'.');});
}
function copy(t,said){try{navigator.clipboard.writeText(t).then(function(){NU.toast(said||'Copied.');},function(){NU.toast('Copying is blocked here. Select the text instead.');});}catch(e){NU.toast('Copying is blocked here. Select the text instead.');}}

/* ---------- speaking ---------- */
/* ear: the box the user's words go into. soon: the box whose microphone is still opening. The last words of a box can come late,
   so the next one takes over only when it really listens, and a box that was sent or closed hears nothing any more. */
var ear=null,soon=null;
function heard(x,settled){
  var b=ear;if(!b)return;var has=String(b.get()||''),w,y;x=String(x||'').trim();
  if(b.skip){if(settled){b.skip=false;b.base=b.last=has;b.cut=b.n=0;}return;}
  /* The user typed or cleared in between: it goes on from what stands there, without the part of this phrase that is in already. */
  if(has!==b.last){b.base=has;b.cut=b.n;}
  w=x.split(/\s+/).filter(Boolean);b.n=w.length;if(b.cut)x=w.slice(b.cut).join(' ');
  y=b.base+(b.base&&x&&!/\s$/.test(b.base)?' ':'')+x;b.last=y;if(y!==has)b.set(y);
  if(settled){b.base=y;b.cut=b.n=0;}
}
function earOff(){try{Promise.resolve(dict.stop()).then(null,function(){});}catch(e){}}
/* What stood in this box is on the list. The ear stays open, only the rest of that phrase is dropped. */
function onward(k){if(ear&&ear.k===k&&ear.n)ear.skip=true;}
/* What stood in this box is on its way. */
function hush(k){
  if(ear&&ear.k===k)ear=null;if(soon&&soon.k===k)soon=null;
  if(dict&&S.micFor===k){S.micFor=null;S.listening=false;earOff();}
}
function dictUp(d){
  dict=d;if(!d)return;
  try{
    d.onPartial(function(e){heard(e&&e.text,false);});
    d.onFinal(function(e){heard(e&&e.text,true);});
    d.onState(function(e){
      var s=e&&e.state;S.listening=s==='listening';
      if(!S.listening){if(s!=='starting'&&!soon)S.micFor=null;}
      else if(soon){ear=soon;soon=null;ear.last=String(ear.get()||'');ear.base=ear.last;ear.n=ear.cut=0;S.micFor=ear.k;}
      else if(!S.micFor){S.listening=false;earOff();}   /* it opened after the user had sent */
  NU.changed();
});
  }catch(e){dict=null;}
  NU.changed();
}
/* The installed app and Safari cannot listen themselves. The button stays: it puts the cursor in the box and names the key
   that makes the computer type what the user says. A phone has that key on its keyboard, so there the button is left out. */
var MAC=false,WIN=false,COARSE=false;try{var pf=String(navigator.platform||navigator.userAgent||'');MAC=/Mac/i.test(pf);WIN=/Win/i.test(pf);COARSE=navigator.maxTouchPoints>0&&!!window.matchMedia&&window.matchMedia('(pointer: coarse)').matches;}catch(e){}
NU.micTap=function(){};NU.ctxTap=function(){};NU.hasMic=function(){return !!dict;};
function mic(key,get,set,el){
  if(!dict){
    var bx=el&&el.parentNode?el.parentNode.querySelector('textarea,input:not([type=file])'):null;if(bx)bx.focus();
    NU.micTap('key');NU.toast(MAC?'No dictation in this window. Press the mic key (F5) on your Mac and speak. It types here.':'No dictation in this window. Press Windows + H and speak. It types here.',{ms:9000});return;
}
  var here=S.micFor===key,open=S.listening||soon,box=!COARSE&&el&&el.parentNode?el.parentNode.querySelector('textarea,input:not([type=file])'):null;
  if(box){box.focus();try{box.setSelectionRange(box.value.length,box.value.length);}catch(e){}}   /* so the user can go on typing there */
  if(open){soon=null;S.micFor=null;S.listening=false;NU.changed();earOff();if(here)return;}
  NU.micTap('on');var me=soon={k:key,get:get,set:set};S.micFor=key;NU.changed();
  var p;try{p=dict.start();}catch(e){p=Promise.reject(e);}
  Promise.resolve(p).catch(function(e){var mine=soon===me;if(mine)soon=S.micFor=null;if(e&&e.code==='not_granted')dict=null;if(mine&&!(e&&e.code==='stopped'))NU.toast('The microphone is not available here. Type instead.');NU.changed();});
}
function Mic(p){if(!dict&&(COARSE||!(MAC||WIN)))return null;var on=S.listening&&S.micFor===p.k;return html`<button type="button" class=${cx('ib mic',p.sm&&'sm',on&&'on')} title=${on?'Stop':'Speak'} aria-label=${on?'Stop listening':'Speak'} aria-pressed=${on?'true':'false'} onClick=${function(e){mic(p.k,p.get,p.set,e.currentTarget);}}>${on?I('stop',p.sm?15:18):I('mic',p.sm?15:18)}</button>`;}

/* ---------- the add box ---------- */
function setCap(v){S.cap=v;NU.ls('nu14.cap',v||null);NU.changed();}
function addNow(o){
  var v=S.cap.trim();if(!v)return;var spoken=!!S.capSpoken;S.capSpoken=false;
  hush('cap');setCap('');NU.capture(v,Object.assign({via:spoken?'voice':'typed'},o||{}));
  if(S.view!=='home'&&!(S.view==='p'&&o&&o.project===S.arg))NU.toast('Added to your list.',{label:'Open',fn:function(){NU.go('home');}});
}
function AddBox(p){
  var ref=useRef(null),o=p.o||{};
  useLayoutEffect(function(){var e=ref.current;if(!e)return;e.style.height='auto';e.style.height=Math.min(e.scrollHeight,p.sheet?320:168)+'px';});
  useEffect(function(){if(p.sheet&&ref.current)ref.current.focus();},[]);
  var set=function(v){S.capSpoken=true;setCap(v);};
  return html`<div class=${cx('add',S.cap&&'has',p.sheet&&'sheeta')}><span class="ai" aria-hidden="true">${I('plus')}</span>
    <textarea id=${p.sheet?'cap2':'cap'} ref=${ref} rows=${p.sheet?3:1} value=${S.cap} placeholder=${p.ph||'Add a task'} aria-label="Add a task" enterkeyhint=${p.sheet?'enter':'done'}
      onInput=${function(e){setCap(e.target.value);}}
      onKeyDown=${function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!p.sheet){e.preventDefault();addNow(o);}else if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();addNow(o);if(p.sheet){S.sheet=false;NU.changed();}}else if(e.key==='Escape'){e.stopPropagation();e.target.blur();if(p.sheet){S.sheet=false;NU.changed();}}}}/>
    <${Mic} k="cap" get=${function(){return S.cap;}} set=${set}/>
    ${S.cap.trim()?html`<button type="button" class="send" aria-label="Add" onClick=${function(){addNow(o);if(p.sheet){S.sheet=false;NU.changed();}}}>${I('up')}</button>`:null}</div>`;
}

/* ---------- a row ---------- */
function Tick(p){var t=p.t,done=t.state!=='open'||S.fin[t.id];return html`<button type="button" class=${cx('tick',done&&'on',p.big&&'big')} aria-label=${done?'Open again':'Mark done: '+t.title} onClick=${function(e){e.stopPropagation();if(t.state!=='open')NU.reopen(t.id);else tick(t.id,e.currentTarget);}}>${I('check',p.big?16:13)}</button>`;}
function Dots(){return html`<span class="wk" aria-hidden="true"><i></i><i></i><i></i></span>`;}
/* The next step as one small button. It opens the task, where the whole of it stands. Only what can be taken back or what is
   on the line in full is done from here: ticking off, saying yes to an invitation, opening a page. */
var CHI={email:'mail',teams:'teams',whatsapp:'whatsapp',linkedin:'linkedin'};
var CHN={email:'Mail',teams:'Teams',whatsapp:'WhatsApp',linkedin:'LinkedIn'};
/* The word is the thing itself (a mail, a question, something to read), because the button only opens it.
   Gold is what one tap finishes. */
function stepOf(m){
  switch(m.kind){
    case 'message':return {ic:CHI[m.msg.ch]||'mail',w:m.msg.reply?'Reply':CHN[m.msg.ch]||'Mail'};
    case 'ask':return {ic:'ask',w:'Question'};case 'read':return {ic:'file',w:'Read'};case 'done':return {ic:'check',w:'Done?',now:1};
    case 'invite':return clash(m)?{ic:'cal',w:'Invite'}:{ic:'cal',w:'Accept',now:1};case 'event':return {ic:'cal',w:'Meeting'};
    case 'link':return {ic:'out',w:'Open'};case 'steps':return {ic:'list',w:'Steps'};
    case 'wait':return {ic:'clock',w:'Wait'};case 'change':return {ic:'edit',w:'Change'};case 'back':return m.answered?{ic:'mail',w:'Answered'}:{ic:'clock',w:'Nudge'};
}
  return {ic:'list',w:'Open'};
}
function Next(p){
  var t=p.t,id=t.id,b=S.busy[id],m=NU.move(t),out=S.out[id],aw,x,stop=function(e){e.stopPropagation();};
  if(b)return html`<span class="wt" title=${b.what} aria-label=${b.what}><${Dots}/></span>`;
  if(S.live[id]==='sorting')return html`<span class="wt" title="Claude is sorting this" aria-label="Claude is sorting this"><${Dots}/></span>`;
  if(out)return out.live?html`<span class="wt" title="On its way" aria-label="On its way"><${Dots}/></span>`:html`<button type="button" class="pill plain" onClick=${function(e){stop(e);NU.unsend(id);}}>Undo</button>`;
  if(!m||NU.waiting(t)){aw=NU.away(t);return aw?html`<span class="wt" title=${aw.status==='working'?'Claude is working on it, on your Mac':'Handed to Claude on your Mac at '+NU.fmtT(aw.since)}>On your Mac</span>`:null;}
  if(NU.askedFor(id,m)||NU.errOf(id,m))return null;
  x=stepOf(m);var body=html`${I(x.ic,15)}<span>${x.w}</span>`,say=m.kind==='ask'?m.ask.q:m.say;
  /* A site the user does not work in every day opens from the task, where its name stands. */
  if(m.kind==='link'&&!site(m.link.u))return html`<a class="pill plain" title=${m.link.t||say} href=${m.link.u} target="_blank" rel="noopener" onClick=${stop}>${body}</a>`;
  return html`<button type="button" class=${cx('pill',!x.now&&'plain')} title=${say} onClick=${function(e){stop(e);if(m.kind==='done')tick(id,e.currentTarget);else if(m.kind==='invite'&&x.now)NU.take(id);else NU.open(id);}}>${body}</button>`;
}
/* A second line only when something needs saying: it did not go, or did it go? */
function Sub(p){
  var t=p.t,id=t.id,m=NU.move(t),stop=function(e){e.stopPropagation();},gp;if(!m||NU.waiting(t)||S.out[id]||S.busy[id])return null;
  if(NU.errOf(id,m)){gp=m.kind==='message'&&NU.sendGap(m.msg);return html`<div class="sub"><span class="er">${NU.errOf(id,m)}</span><button type="button" class=${cx('pill',(gp||m.kind==='message')&&'plain')} onClick=${function(e){stop(e);if(gp||m.kind==='message')NU.open(id);else if(m.kind==='invite')NU.invite(id,NU.ansOf(id,m)||'accept');else NU.take(id);}}>${gp||m.kind==='message'?'Open':'Try again'}</button></div>`;}
  if(NU.askedFor(id,m))return html`<div class="sub"><span>Did it go?</span><button type="button" class="pill" onClick=${function(e){stop(e);NU.wentOut(id);}}>Yes, sent</button><button type="button" class="pill plain" onClick=${function(e){stop(e);delete S.asked[id];NU.changed();}}>Not yet</button></div>`;
  return null;
}
var sw=null;
/* On the phone: the facts of a line one after the other. What does not fit is left out whole. */
function Facts(p){return html`<div class="fx">${p.a.filter(Boolean).map(function(f){return html`<span class=${cx('f',f.c)}>${f.t}</span>`;})}</div>`;}
function rowFacts(t,p,w,dy,ag,pj){
  var who=w&&{t:html`${w.n}${w.more?' +'+w.more:''}`},wt=NU.waiting(t),li=!p.inList&&pj?{c:'ls1',t:html`<${Emo} p=${pj}/>${pj.name}`}:null;
  return wt?[who,{t:ag?ag+' d':'today'},dy&&{t:'back '+dy.txt},li]:[dy&&{c:dy.hot?'late':'dt',t:dy.txt+(dy.tm?' '+dy.tm:'')},who,{t:ag?ag+' d':'New'},li];
}
function Row(p){
  var t=p.t,id=t.id,sel=S.sel===id||(!S.sel&&S.cur===id),st=NU.stepLine(t),sn=st?st.split('/'):null,pj=NU.P(t.project),d=S.drag,w=whoOf(t),dy=dayOf(t,p.inToday),ag=ageOf(t);
  function ts(e){if(e.touches.length!==1)return;sw={id:id,x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,on:false};}
  function tm(e){if(!sw||sw.id!==id)return;var dx=e.touches[0].clientX-sw.x,dy=e.touches[0].clientY-sw.y;if(!sw.on&&Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.6)sw.on=true;if(sw.on){sw.dx=dx;var el=e.currentTarget.querySelector('.rin');el.style.transform='translateX('+Math.max(-120,Math.min(120,dx))+'px)';e.currentTarget.dataset.sw=dx>70?'done':dx<-70?'today':'';}}
  function te(e){var r=e.currentTarget,el=r.querySelector('.rin');if(!sw||sw.id!==id)return;var dx=sw.dx,on=sw.on;sw=null;el.style.transform='';r.dataset.sw='';if(!on)return;S.swiped=Date.now();if(dx>70)tick(id,r.querySelector('.tick'));else if(dx<-70){NU.star(id);NU.toast(t.today?'Off today.':'On today.');}}
  return html`<div class=${cx('row',sel&&'sel',S.fin[id]&&'fin',d&&d.id===id&&'drag',d&&d.over===id&&(d.after?'aft':'bef'))} role="listitem" data-id=${id} draggable=${!narrow()}
      onDragStart=${function(e){S.lp=null;S.drag={id:id};try{e.dataTransfer.setData('text/plain',t.title);e.dataTransfer.effectAllowed='move';}catch(x){}setTimeout(NU.changed,0);}} onDragEnd=${function(){S.drag=null;NU.changed();}}
      onDragOver=${function(e){if(!S.drag||S.drag.id===id||!p.sec)return;e.preventDefault();var r=e.currentTarget.getBoundingClientRect(),a=e.clientY>r.top+r.height/2;if(S.drag.over!==id||S.drag.after!==a){S.drag.over=id;S.drag.after=a;NU.changed();}}}
      onDrop=${function(e){e.preventDefault();e.stopPropagation();dropOn(p.sec,id);}}
      onTouchStart=${ts} onTouchMove=${tm} onTouchEnd=${te} onTouchCancel=${te}
      onClick=${function(){if(Date.now()-(S.swiped||0)<350)return;NU.open(id);}}>
    <div class="rin"><${Tick} t=${t}/>
      <div class="tc"><button type="button" class="tt" title=${t.title}>${t.title||'Untitled'}</button>${sn?html`<span class="sp" title=${sn[0]+' of '+sn[1]+' steps done'}><i style=${'--p:'+Math.round(100*sn[0]/sn[1])+'%'}></i>${st}</span>`:null}
        <span class="ha"><button type="button" class=${cx('ib sm',t.today&&'st')} title=${t.today?'Take off today':'Do it today'} aria-label=${t.today?'Take off today':'Do it today'} onClick=${function(e){e.stopPropagation();NU.star(id);}}>${I('star',16)}</button></span></div>
      ${narrow()?html`<${Facts} a=${rowFacts(t,p,w,dy,ag,pj)}/>`:html`<div class="cs"><span class="c dy">${dy?html`<span class=${cx('dt',dy.hot&&'late')}>${dy.txt}</span>${dy.tm?html` <span class=${cx('dt',dy.hot&&'late')}>${dy.tm}</span>`:null}`:null}</span>
        <span class="c wh" title=${w?w.n:null}>${w?html`<${Face} n=${w.n}/><${Name} n=${w.n}/>${w.more?html`<span class="mo">+${w.more}</span>`:null}`:null}</span>
        ${p.inList?null:html`<button type="button" class=${cx('c ls lb',!pj&&'no')} title=${pj?pj.name+'. Click to change the list':'Put it on a list'} aria-label=${'List: '+(pj?pj.name:'none')+'. Change'} aria-haspopup="menu" aria-expanded=${S.lp&&S.lp.id===id?'true':'false'} onClick=${function(e){e.stopPropagation();openLists(id,e.currentTarget);}}>${pj?html`<${Emo} p=${pj}/><span class="el">${pj.name}</span>`:html`${I('plus',14)}<span class="el">List</span>`}</button>`}
        <span class=${cx('c ag',ag>=30&&'old')} title=${NU.waiting(t)?'Waiting for '+ag+' '+NU.pl(ag,'day'):'Added '+NU.fmtDay(t.createdAt)}>${ag?ag+' d':NU.waiting(t)?'today':'New'}</span></div>`}
      <span class="c nx"><${Next} t=${t}/></span><${Sub} t=${t}/></div></div>`;
}
function dropOn(sec,over){
  var d=S.drag;S.drag=null;NU.changed();if(!d||!sec)return;var t=NU.T(d.id);if(!t)return;var s=NU.sections(sec.list?sec.list():null)[sec.k]||[],after=d.after;
  /* Sorted by a column: putting a line somewhere means the user's own order, so that comes back. Onto another table it only changes the table. */
  if(sortOn(!!sec.list)){if(s.indexOf(t)<0)over=null;else if(!over)return;else{setSort(null);NU.toast('Back in your own order.');}}
  var a=s.filter(function(x){return x.id!==d.id;}),i=over?a.findIndex(function(x){return x.id===over;})+(after?1:0):0,prev=a[i-1],nx=a[i],p={};
  if(sec.k==='today'){
    var g=function(x){return +x.todayRank||NU.rk(x);};p.todayRank=prev&&nx?(g(prev)+g(nx))/2:prev?g(prev)+1000:nx?g(nx)-1000:Date.now();
    if(!t.today){p.today=true;p.todayAt=NU.today();}
  }else if(sec.k==='todo'){
    p.rank=prev&&nx?(NU.rk(prev)+NU.rk(nx))/2:prev?NU.rk(prev)-1000:nx?NU.rk(nx)+1000:Date.now();
    if(t.today){p.today=false;p.todayAt=null;}if(NU.dateOf(t)&&s.indexOf(t)<0){p.due=null;p.when=null;p.snoozeUntil=null;}if(NU.waiting(t)){p.waitingOn='';p.followUp=null;}
  }else return;
  NU.upT(d.id,p);
}
/* The names of the columns. One tap sorts by it, a second turns it round, a third gives the user's own order back. */
var KEYS={wh:function(t){var w=whoOf(t);return w?String(w.n).toLowerCase():'\uffff';},ls:function(t){var p=NU.P(t.project);return p?String(p.name||'').toLowerCase():'\uffff';},dy:function(t){var d=dayOf(t);return d?d.k+(d.tm||''):'9999';},ag:function(t){return String(99999-ageOf(t)).padStart(5,'0');},nx:function(t){var m=NU.waiting(t)?null:NU.move(t);return m?stepOf(m).w:'\uffff';}};
var KN={wh:'who',ls:'list',dy:'date',ag:'age',nx:'next step'};
function setSort(v){S.sort=v;NU.ls('nu15.sort',v?JSON.stringify(v):null);NU.changed();}
/* The sort that counts here. The phone has no heads to sort by, and a page of one list has no column for the list. */
function sortOn(inList){var s=S.sort;return s&&KEYS[s.k]&&!narrow()&&!(inList&&s.k==='ls')?s:null;}
function sorted(a,inList){
  var s=sortOn(inList),f=s&&KEYS[s.k];if(!f)return a;var e=function(v){return v==='\uffff'||v==='9999';};
  return a.map(function(t,i){return {t:t,v:f(t),i:i};}).sort(function(x,y){if(e(x.v)!==e(y.v))return e(x.v)?1:-1;return (x.v<y.v?-1:x.v>y.v?1:0)*(s.d||1)||x.i-y.i;}).map(function(x){return x.t;});
}
function Th(p){
  var s=S.sort,on=s&&s.k===p.k;
  return html`<button type="button" class=${cx('th',p.k,on&&'on')} title="Sort" aria-label=${'Sort by '+p.t.toLowerCase()} onClick=${function(){setSort(!on?{k:p.k,d:1}:s.d===1?{k:p.k,d:-1}:null);}}>${p.t}${on?html`<span class=${cx('ar',s.d<0&&'up')}>${I('down',12)}</span>`:null}</button>`;
}
/* Says so when a sort is on, also where its column has no room. */
function Sorted(p){var s=sortOn(p.inList);return s?html`<button type="button" class="chp" title="Back to your own order" onClick=${function(){setSort(null);}}><span>Sorted by <b>${KN[s.k]}</b></span>${I('x',14)}</button>`:null;}
/* The columns are the same in every table of a page, so the facts stand under each other all the way down. One that nothing on the page uses is not there. */
function cols(s){
  var o=s.todo.concat(s.coming),a=s.today.concat(o,s.waiting);
  return cx(!s.today.some(function(t){return dayOf(t,true);})&&!o.concat(s.waiting).some(function(t){return dayOf(t);})&&'nod',!a.some(whoOf)&&'now',!a.some(function(t){return S.busy[t.id]||S.out[t.id]||NU.away(t)||(!NU.waiting(t)&&NU.move(t));})&&'nonx');
}
function Section(p){
  if(!p.items.length&&!p.keep)return null;
  var key=p.k,f=S.fold[key]!=null?S.fold[key]:!!p.shut,own=p.sec,items=sorted(p.items,p.inList),ok=function(){return S.drag&&own&&(key==='today'||key==='todo');},w=key==='waiting';
  return html`<section class=${cx('sec',p.cols,f&&items.length&&'shut')} data-k=${key} onDragOver=${function(e){if(ok())e.preventDefault();}} onDrop=${function(e){if(!ok())return;e.preventDefault();dropOn(p.sec,S.drag.over);}}>
    <div class="hd"><h2><button type="button" class="sh" aria-expanded=${f?'false':'true'} onClick=${function(){S.fold[key]=!f;NU.ls('nu14.fold',JSON.stringify(S.fold));NU.changed();}}>${items.length?html`<span class="ch">${I('down',14)}</span>`:null}${p.title}<span class="n">${p.items.length||''}</span></button>${p.items.length?null:p.empty||null}${p.side||null}</h2>
      ${items.length&&!f?html`<div class="cs"><${Th} k="dy" t=${w?'Back':'Date'}/><${Th} k="wh" t="Who"/>${p.inList?null:html`<${Th} k="ls" t="List"/>`}<${Th} k="ag" t=${w?'Waited':'Age'}/></div>${w||/nonx/.test(p.cols)?null:html`<${Th} k="nx" t="Next step"/>`}`:null}</div>
    ${f||!items.length?null:html`<div class="tb" role="list">${items.map(function(t){return html`<${Safe} key=${t.id} v=${t.updatedAt} alt=${html`<div class="row" data-id=${t.id}><div class="rin"><${Tick} t=${t}/><div class="tc"><button type="button" class="tt" onClick=${function(){NU.open(t.id);}}>${t.title}</button></div></div></div>`}><${Row} t=${t} sec=${own} inList=${p.inList} inToday=${key==='today'}/></${Safe}>`;})}</div>`}
    ${ok()&&!items.length?html`<p class="drop">Drop it here</p>`:null}</section>`;
}
function Work(){return S.capWork.length?html`<div class="tb wk1">${S.capWork.map(function(c){return html`<div class="row ghost" key=${c.id}><div class="rin"><span class="tick"></span><div class="tc"><span class="tt">${NU.short(c.text,160)}</span></div><span class="c nx"><span class="wt" title="Claude is sorting this" aria-label="Claude is sorting this"><${Dots}/></span></span></div></div>`;})}</div>`:null;}

/* ---------- home ---------- */
/* What is still to pick: a task that is done or already on today is not. */
function picks(d){return d&&d.state==='ready'?d.picks.filter(function(x){var t=NU.T(x.id);return t&&NU.isOpen(t)&&!t.today;}):[];}
/* A number and its word. */
function Stat(p){return html`<button type="button" class=${cx('stn',p.c)} title=${p.title||null} onClick=${p.fn}><b>${p.v}</b> ${p.w}</button>`;}
function jump(k){var e=document.querySelector('.sec[data-k='+k+']');if(e)e.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});}
function DayPanel(){
  var d=S.day;if(!d)return null;
  if(d.state==='busy')return html`<div class="day"><p class="soft">Reading your list and your calendar<${Dots}/></p></div>`;if(!S.dayOpen)return null;
  var ps=picks(d),on=ps.filter(function(x){return x.on;});if(!ps.length)return null;
  return html`<div class="day"><p><b>Picks for today</b></p>${ps.map(function(x){var t=NU.T(x.id);if(!t||!NU.isOpen(t))return null;return html`<label key=${x.id}><input type="checkbox" checked=${x.on} onChange=${function(){x.on=!x.on;NU.changed();}}/><span><span class="dt1">${t.title}</span><span class="dt2">${x.why}</span></span></label>`;})}
    <div class="bt"><button type="button" class="gold" disabled=${!on.length} onClick=${function(){on.forEach(function(x){NU.star(x.id,true);});S.day=null;if(d.meta)NU.setMeta('day',{state:'yes'});NU.toast(on.length+' '+NU.pl(on.length,'task')+' on today.');}}>Put ${on.length} on today</button><button type="button" class="tx" onClick=${function(){S.day=null;if(d.meta)NU.setMeta('day',{state:'no'});NU.changed();}}>No, thanks</button></div></div>`;
}
/* First time on a device: one card from Claude for everything, and only when the user asks for it. */
S.okHide=NU.ls('nu14.okhide')==='1';
function OkPanel(){
  var b=useState(false);if(!NU.needOk()||S.okHide||S.run)return null;
  return html`<div class="day ok1"><p><b>Switch Claude on for this device</b></p>
    <p class="soft">For mail, calendar, Teams, HubSpot and your phone notes. You are asked once.</p>
    <div class="bt"><button type="button" class="gold" disabled=${b[0]} onClick=${function(){b[1](true);NU.allow().then(function(){b[1](false);if(!NU.needOk())NU.toast(NU.okFor('sample')==='granted'?'Claude is on.':'Claude stays off here. Settings has the switch.');});}}>Switch on</button><button type="button" class="tx" onClick=${function(){S.okHide=true;NU.ls('nu14.okhide','1');NU.toast('You find it in Settings.');}}>Not now</button></div></div>`;
}
function Home(){
  var s=NU.sections(),r=NU.ready().length,n=s.today.length+s.todo.length+s.coming.length,un=NU.hasClaude()&&S.loaded.tasks?NU.unlooked().length:0,au=S.loaded.closed?NU.autoDone().length:0,d=S.day,pk=picks(d).length,sg=NU.openSugs().length,cl=cols(s);
  /* First what has a clock on it, the soonest on top, then what came back to the user, then the newest. */
  var up=s.todo.filter(function(t){return t.waitingOn||(NU.move(t)||{}).kind==='back';}),todo=NU.first(up.concat(s.todo.filter(function(t){return up.indexOf(t)<0;})));
  return html`<div class="col">
    <header class="top"><h1><${Day0}/></h1>${S.loaded.tasks||S.cached||S.demo?html`<div class="sts"><${Stat} v=${s.today.length+s.todo.length} w="to do" fn=${function(){jump(s.today.length?'today':'todo');}}/>${s.coming.length?html`<${Stat} v=${s.coming.length} w="coming up" c="far" fn=${function(){jump('coming');}}/>`:null}<${Stat} v=${s.waiting.length} w="waiting" title="Waiting on others" fn=${function(){jump('waiting');}}/>${sg?html`<${Stat} v=${sg} w="to decide" c="far" title="Suggestions" fn=${function(){NU.go('suggestions');}}/>`:null}</div>`:null}${S.run?null:html`<div class="hs"><${Sorted}/>${r>1?html`<button type="button" class="chp" title="One after the other" onClick=${NU.walk}>${I('play',14)}<span>Go through <b>${r}</b></span></button>`:null}${un?html`<button type="button" class="chp" title="These have no next step yet" onClick=${NU.sweep}><span>Let Claude look at <b>${un}</b></span></button>`:null}${au?html`<button type="button" class="chp" onClick=${function(){S.doneOf=null;NU.autoSeen();NU.go('done');}}>${I('check',14)}<span><b>${au}</b> ticked off by Claude</span></button>`:null}</div>`}</header>
    ${narrow()?null:html`<${AddBox}/>`}
    <${OkPanel}/><${DayPanel}/><${Work}/>
    <${Section} k="today" title="Today" keep=${true} cols=${cl} items=${s.today} sec=${{k:'today'}} side=${pk&&!S.dayOpen?html`<button type="button" class="tx sm" onClick=${function(){S.dayOpen=true;NU.changed();}}>See ${pk} ${NU.pl(pk,'pick')}</button>`:NU.hasClaude()&&!d&&n>2&&s.today.length<3?html`<button type="button" class="tx sm" onClick=${function(){S.dayOpen=true;NU.planDay();}}>Suggest my day</button>`:null}
      empty=${html`<span class="empty">${narrow()?'Swipe a task left':'Nothing picked'}</span>`}/>
    <${Section} k="todo" title="To do" keep=${true} cols=${cl} items=${todo} sec=${{k:'todo'}} empty=${html`<span class="empty">Nothing waits</span>`}/>
    <${Section} k="coming" title="Coming up" cols=${cl} items=${s.coming}/>
    <${Section} k="waiting" title="Waiting on others" cols=${cl} items=${s.waiting}/>
  </div>`;
}
/* The date is the title. The short form is for a narrow window. */
function Day0(){return html`<span class="d1">${today()}</span><span class="d2" aria-hidden="true">${NU.WD[new Date(NU.dnum(NU.today())*864e5).getUTCDay()]+' '+md(NU.today())}</span>`;}
function today(){return new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}).replace(',','');}

/* ---------- lists ---------- */
/* What a list holds, in numbers. */
function tally(p){
  var o={open:0,wait:0,done:0,next:null},td=NU.today();
  NU.all('tasks').forEach(function(t){
    if(t.project!==p.id)return;if(t.state==='done'){o.done++;return;}if(!NU.isOpen(t))return;
    if(NU.waiting(t))o.wait++;else o.open++;var d=dayOf(t);if(d&&d.k>=td&&(!o.next||d.k<o.next.k))o.next=d;
});
  (p.dates||[]).forEach(function(d){if(d&&(d.state||'fixed')==='fixed'&&NU.isDate(d.from)&&d.from>=td&&(!o.next||d.from<o.next.k))o.next={k:d.from,txt:dm(d.from)};});
  o.all=o.open+o.wait+o.done;return o;
}
/* What is left on a list, open and waiting, as one thin bar. The longest list fills it. */
function Share(p){var x=p.x,n=x.open+x.wait;if(!n)return html`<span class="shr nil"></span>`;var l=x.open+' open, '+x.wait+' waiting';return html`<span class="shr" style=${'--w:'+Math.max(4,100*n/p.mx).toFixed(1)+'%'} role="img" aria-label=${l} title=${l}>${[['o',x.open],['w',x.wait]].map(function(a){return a[1]?html`<i class=${a[0]} style=${'flex:'+a[1]}></i>`:null;})}</span>`;}
function Num(p){return html`<span class=${cx('c nm',p.k,!p.v&&'z')} aria-label=${p.v+' '+p.w}>${p.v||''}</span>`;}
function Lists(){
  /* The lists with work on them first, in the user's order. */
  var a=NU.lists().map(function(p){return {p:p,x:tally(p)};}),lf=function(q){return q.x.open+q.x.wait;},mx=Math.max.apply(null,a.map(lf).concat(1));a=a.filter(lf).concat(a.filter(function(q){return !lf(q);}));
  return html`<div class="col"><header class="top"><h1>Lists</h1></header>
    ${narrow()?html`<div class="ends"><${Nav} v="meetings">${I('meet')}${'Meetings'}</${Nav}><${Nav} v="done">${I('done')}${'Done'}</${Nav}><${Nav} v="settings">${I('gear')}${'Settings'}</${Nav}></div>`:null}
    <section class="sec lt"><div class="hd"><span class="th">List</span><span class="th nm sh1"><i class="o"></i>Open</span><span class="th nm sh1"><i class="w"></i>Waiting</span><span class="th nm">Done</span><span class="th shr"></span><span class="th dy">Next date</span></div>
    <div class="tb">${a.map(function(q){var p=q.p,x=q.x;return html`<button type="button" class="lr" key=${p.id} onClick=${function(){NU.go('p',p.id);}}><span class="c nme"><${Emo} p=${p}/><b class="el">${p.name}</b></span><${Num} v=${x.open} w="open"/><${Num} v=${x.wait} k="wt1" w="waiting"/><${Num} v=${x.done} k="dn1" w="done"/><${Share} x=${x} mx=${mx}/><span class="c dy">${x.next?x.next.txt:null}</span></button>`;})}</div></section>
    <${NewList}/>${narrow()?html`<div class="ends one"></div>`:null}</div>`;
}
function NewList(){
  var st=useState(false),v=useState('');
  function go(){var n=v[0].trim();if(!n)return;var id=NU.newList(n);v[1]('');st[1](false);NU.go('p',id);}
  if(!st[0])return html`<button type="button" class="tx nl" onClick=${function(){st[1](true);}}>${I('plus',16)} New list</button>`;
  return html`<form class="nlf" onSubmit=${function(e){e.preventDefault();go();}}><input autofocus ref=${function(e){if(e&&!e._f){e._f=1;e.focus();}}} value=${v[0]} maxlength="60" placeholder="Name of the list" aria-label="Name of the list" onInput=${function(e){v[1](e.target.value);}} onKeyDown=${function(e){if(e.key==='Escape'){e.stopPropagation();st[1](false);}}}/><button class="gold">Add</button></form>`;
}
var EMO=['📈','🤝','🌴','🏛️','🗽','✈️','🏠','🏡','🤖','🃏','🪩','🎄','🎙️','💼','📣','💶','📝','🎯','🧠','⚖️','🎟️','🛠️','❤️','⭐'];
/* Keeps what the user types in its own hands, so a change elsewhere on the page never wipes it. */
function DateForm(p){
  var d=p.d,st=useState({t:d.title||'',a:d.from||'',b:d.to||'',s:d.state||'fixed'}),v=st[0];
  function set(k){return function(e){var o={};o[k]=e.target.value;st[1](function(q){return Object.assign({},q,o);});};}
  return html`<form class="df" onSubmit=${function(e){e.preventDefault();var t=v.t.trim(),a=v.a||null,b=v.b||a;if(!t)return;p.put({id:d.id||'d'+NU.uid(),title:t,from:a,to:b&&a&&b<a?a:b,state:a||v.s!=='fixed'?v.s:'open',when:v.s==='fixed'?'':d.when||'',t:NU.iso(),via:'app'});}}>
    <input name="t" placeholder="Where or what" aria-label="Where or what" value=${v.t} onInput=${set('t')}/><label>From<input type="date" name="a" value=${v.a} onInput=${set('a')}/></label><label>To<input type="date" name="b" value=${v.b} onInput=${set('b')}/></label><label>How sure<select name="s" value=${v.s} onChange=${set('s')}><option value="fixed">Fixed</option><option value="open">Dates open</option><option value="maybe">Not decided</option></select></label>
    <div class="bt"><button class="gold">Save</button>${d.id?html`<button type="button" class="tx" onClick=${p.drop}>Remove</button>`:null}<button type="button" class="tx" onClick=${p.close}>Cancel</button></div></form>`;
}
/* Trips and dates on one line of time. What is fixed is a full bar, what is open or not decided an outline. */
function Cal(p){
  var pr=p.p,td=NU.today(),n0=NU.dnum(td),ds=(pr.dates||[]).filter(function(d){return d&&d.title;}),by=function(a,b){return String(a.from||'9').localeCompare(String(b.from||'9'));},gone=function(d){return d.from&&(d.to||d.from)<td;},up=ds.filter(function(d){return !gone(d);}).sort(by),old=ds.filter(gone).sort(by),st=useState(null),ed=st[0],setEd=st[1],so=useState(false),L=so[0]?old.concat(up):up,fx=L.some(function(d){return NU.isDate(d.from)&&(d.state||'fixed')==='fixed';});
  var ST={fixed:'Fixed',open:'Dates open',maybe:'Not decided'},from=[td].concat(L.map(function(d){return d.from;}).filter(NU.isDate).map(function(k){return k<NU.plus(-183)?NU.plus(-183):k;})).sort()[0],to=[NU.plus(75)].concat(L.map(function(d){return d.to||d.from;}).filter(NU.isDate)).sort().pop();
  var y=+from.slice(0,4),m=+from.slice(5,7)-1,ms=[],e;do{ms.push([y,m]);m++;if(m>11){m=0;y++;}e=y+'-'+String(m+1).padStart(2,'0')+'-01';}while(e<=to&&ms.length<18);
  var a0=NU.dnum(ms[0][0]+'-'+String(ms[0][1]+1).padStart(2,'0')+'-01'),span=NU.dnum(e)-a0,pc=function(n){return Math.max(0,Math.min(100,100*(n-a0)/span)).toFixed(2)+'%';},mk=ms.map(function(x){return {l:pc(NU.dnum(x[0]+'-'+String(x[1]+1).padStart(2,'0')+'-01')),t:NU.MON[x[1]],y:x[0]};}),grid=mk.slice(1).map(function(x){return html`<i class="gl" style=${'left:'+x.l}></i>`;});
  function put(d){var a=NU.clone(pr.dates||[]),x=a.filter(function(q){return q.id===d.id;})[0];if(x)Object.assign(x,d);else a.push(d);NU.upd('projects',pr.id,{dates:a});setEd(null);}
  function form(d){return html`<${DateForm} key=${d.id||'new'} d=${d} put=${put} close=${function(){setEd(null);}} drop=${function(){var was=NU.clone(pr.dates||[]);NU.upd('projects',pr.id,{dates:was.filter(function(q){return q.id!==d.id;})});setEd(null);NU.toast('Removed: '+d.title,{label:'Undo',fn:function(){NU.upd('projects',pr.id,{dates:was});}});}}/>`;}
  function row(d){
    var s=ST[d.state]?d.state:'fixed',f=NU.isDate(d.from),b=NU.dnum(d.to||d.from||td),a=f?NU.dnum(d.from):0,in_=f?a-n0:null;
    return html`<button type="button" class=${cx('ce',gone(d)&&'past')} key=${d.id} onClick=${function(){setEd(d.id);}}><b class="el ct">${d.title}</b><span class="c cw">${f&&s==='fixed'?NU.fmtRange(d.from,d.to):d.when||(f?'around '+NU.fmtRange(d.from,d.to):'No date yet')}</span>${fx?html`<span class="c cd">${f&&s==='fixed'?(b-a+1)+' d':null}</span><span class="c ci">${f&&s==='fixed'&&!gone(d)?in_>0?'in '+in_+' d':'Now':null}</span>`:null}<span class=${'c cs1 '+s}>${ST[s]}</span><span class="trk">${grid}<i class="nw" style=${'left:'+pc(n0)}></i>${f&&b>=a0&&a<a0+span?html`<i class=${'bar1 '+s} style=${'left:'+pc(a)+';width:calc('+pc(b+1)+' - '+pc(a)+')'}></i>`:null}</span></button>`;
}
  return html`<section class=${cx('sec cal',!fx&&'nofx')}><div class="hd"><h2><span class="sh">Dates<span class="n">${up.length||''}</span></span>${old.length?html`<button type="button" class="tx sm" onClick=${function(){so[1](!so[0]);}}>${so[0]?'Hide earlier':old.length+' earlier'}</button>`:null}</h2><span class="th cw">When</span>${fx?html`<span class="th cd">Days</span><span class="th ci">Starts</span>`:null}<span class="th cs1">Status</span><span class="trk ax">${mk.map(function(x,i){return html`<span style=${'left:'+x.l}>${mk.length>9&&i%2?'':x.t}</span>`;})}</span></div>
    <div class="tb">${L.length?L.map(function(d){return ed===d.id?html`<div class="efr" key=${d.id}>${form(d)}</div>`:row(d);}):html`<p class="empty">Nothing ahead</p>`}</div>
    ${ed==='new'?form({}):html`<button type="button" class="tx nl" onClick=${function(){setEd('new');}}>${I('plus',16)} Add a date</button>`}</section>`;
}
function ListPage(){
  var id=S.arg,p=NU.P(id),st=useState(false),more=st[0],setMore=st[1];
  if(!p)return html`<div class="col"><p class="empty">${S.loaded.projects?'This list is gone.':'Opening the list.'}</p></div>`;
  var L=function(){return NU.all('tasks').filter(function(t){return NU.isOpen(t)&&t.project===id;});},s=NU.sections(L()),open=s.today.concat(NU.first(s.todo)),done=NU.all('tasks').filter(function(t){return t.project===id&&t.state==='done';}).length;
  var x=tally(p),cl=cols({today:[],todo:open,coming:s.coming,waiting:s.waiting});
  return html`<div class="col"><header class="top"><button type="button" class="emob" aria-label="Change the icon" title="Change the icon" onClick=${function(){setMore(!more);}}>${p.icon||html`<i class="dot"></i>`}</button><${Grow} key=${id} single=${true} class="h1" label="Name of the list" value=${p.name} onSave=${function(v){v=v.trim();if(v)NU.upd('projects',id,{name:v.slice(0,60)});}}/><${Sorted} inList=${true}/><button type="button" class="ib" aria-label="Options" aria-expanded=${more?'true':'false'} onClick=${function(){setMore(!more);}}>${I('dots')}</button></header>
    ${more?html`<div class="opt"><div class="eg">${EMO.map(function(e){return html`<button type="button" class=${p.icon===e?'on':''} onClick=${function(){NU.upd('projects',id,{icon:e});setMore(false);}}>${e}</button>`;})}</div><div class="bt"><button type="button" class="tx" onClick=${function(){NU.upd('projects',id,{look:p.look==='calendar'?'list':'calendar'});setMore(false);}}>${p.look==='calendar'?'Hide the calendar':'Show a calendar'}</button><button type="button" class="tx" onClick=${function(){NU.upd('projects',id,{archived:true});NU.go('home');NU.toast('Archived: '+p.name,{label:'Undo',fn:function(){NU.upd('projects',id,{archived:false});}});}}>Archive this list</button></div></div>`:null}
    <div class="sts lst"><${Stat} v=${x.open} w="open" fn=${function(){jump('todo');}}/>${x.wait?html`<${Stat} v=${x.wait} w="waiting" title="Waiting on others" fn=${function(){jump('waiting');}}/>`:null}${done?html`<${Stat} v=${done} w="done" fn=${function(){S.doneOf=id;NU.go('done');}}/>`:null}${x.next?html`<span class="stn">Next date <b>${x.next.txt}</b></span>`:null}${p.line?html`<button type="button" class="stn lt1" aria-expanded=${S.lineOf===id?'true':'false'} title="Where it stands, in Claude's words" onClick=${function(){S.lineOf=S.lineOf===id?null:id;NU.changed();}}>Latest${p.lineAt?', '+NU.fmtDay(p.lineAt):''}<span class="ch">${I('down',14)}</span></button>`:null}</div>
    ${p.line&&S.lineOf===id?html`<p class="ln">${p.line}</p>`:null}
    ${p.look==='calendar'?html`<${Cal} p=${p} key=${id}/>`:null}
    <${AddBox} o=${{project:id}} ph=${'Add to '+p.name}/><${Work}/>
    <${Section} k="todo" title="To do" keep=${true} cols=${cl} items=${open} sec=${{k:'todo',list:L}} inList=${true} empty=${html`<span class="empty">Nothing open</span>`}/>
    <${Section} k="coming" title="Coming up" cols=${cl} items=${s.coming} inList=${true}/><${Section} k="waiting" title="Waiting on others" cols=${cl} items=${s.waiting} inList=${true}/></div>`;
}

/* ---------- suggestions and meetings ---------- */
/* One line each. What it rests on opens under the line. */
function Sug(p){
  var x=p.x,pj=NU.P(x.project),m=x.m,ck=NU.sugClock(x),op=S.sgo===x.k,yes=x.kind==='update'?'Change':x.kind==='done'?'Tick off':x.kind==='today'?'Today':x.kind==='project'?'New list':'Add',src=m?m.title||'A meeting':x.p?'The list':'Claude',more=x.why||x.quote||(m&&NU.recUrl(m.url)),day=ck?'':NU.isDate((x.r||{}).when)?dm(x.r.when):'',cd=ck?dm(/T23:59$/.test(ck)?ck.slice(0,10):NU.dOf(ck)):'';
  return html`<div class=${cx('sg',op&&'op')} key=${x.k}><div class="sl1"><button type="button" class="sgt" aria-expanded=${op?'true':'false'} title=${x.title} onClick=${function(){S.sgo=op?null:x.k;NU.changed();}}><span class="ch">${I('down',14)}</span><span>${x.title}</span></button>
      ${p.bare?narrow()?html`<${Facts} a=${[(cd||day)&&{c:cd?'late':'dt',t:cd||day},pj&&{c:'ls1',t:html`<${Emo} p=${pj}/>${pj.name}`}]}/>`:html`<div class="cs"><span class="c dy">${cd||day?html`<span class=${cx('dt',cd&&'late')}>${cd||day}</span>`:null}</span><span class="c ls" title=${pj?pj.name:null}>${pj?html`<${Emo} p=${pj}/><span class="el">${pj.name}</span>`:null}</span></div>`:narrow()?html`<${Facts} a=${[cd&&{c:'late',t:cd},{t:m?'Meeting, '+NU.fmtDay(x.at):NU.fmtDay(x.at)},pj&&{c:'ls1',t:html`<${Emo} p=${pj}/>${pj.name}`}]}/>`:html`<div class="cs"><span class="c dy">${cd?html`<span class="dt late">${cd}</span>`:null}</span><span class="c fr2" title=${src}>${I(m?'meet':x.p?'list':'bulb',15)}<span class="el">${src}</span></span><span class="c ls" title=${pj?pj.name:null}>${pj?html`<${Emo} p=${pj}/><span class="el">${pj.name}</span>`:null}</span><span class="c ag">${NU.fmtDay(x.at)}</span></div>`}
      <span class="sa"><button type="button" class="pill plain" onClick=${function(){NU.sugYes(x);}}>${yes}</button><button type="button" class="ib sm" title="No" aria-label=${'No to '+x.title} onClick=${function(){NU.sugNo(x);}}>${I('x',15)}</button></span></div>
    ${op?html`<div class="sd">${x.why?html`<p>${x.why}</p>`:null}${x.quote?html`<p class="quo">"${NU.short(x.quote,300)}"</p>`:null}${m&&!p.bare?html`<p class="src">${m.title||'A meeting'}, ${NU.fmtDay(m.at)}${pj?', for the list '+pj.name:''}</p>`:pj&&!p.bare?html`<p class="src">For the list ${pj.name}</p>`:null}${m&&NU.recUrl(m.url)&&!p.bare?html`<a class="tx sm" href=${NU.recUrl(m.url)} target="_blank" rel="noopener">${I('out',14)}Open in Fathom</a>`:null}${more||pj?null:html`<p>Nothing more is known.</p>`}</div>`:null}</div>`;
}
function SugHead(p){return html`<div class="hd"><h2>${p.children}</h2>${p.bare?null:html`<div class="cs"><span class="th dy">Deadline</span><span class="th fr2">From</span><span class="th ls">List</span><span class="th ag">Found</span></div><span class="th sa"></span>`}</div>`;}
function Suggestions(){
  /* What has a deadline in the next seven days stands on top and never folds away. */
  var a=NU.sugs(),ck=NU.sugClock,fresh=NU.openSugs(a),old=a.filter(function(x){return fresh.indexOf(x)<0;}),st=useState(false);
  useEffect(function(){if(S.loaded.meetings&&S.loaded.suggestions&&NU.newSugs())NU.setMeta('app',{sugSeenAt:NU.iso()});},[S.loaded.meetings,S.loaded.suggestions]);
  function clear(){var keep=old.slice(),by={};keep.forEach(function(x){if(x.m)(by[x.m.id]=by[x.m.id]||[]).push(x.r.id);else NU.sugNo(x,true);});function turn(to){Object.keys(by).forEach(function(mid){var q=NU.get('meetings',mid),r=NU.clone(q.recs||[]);r.forEach(function(y){if(by[mid].indexOf(y.id)>=0){y.state=to;y.answeredAt=NU.iso();}});NU.upd('meetings',mid,{recs:r});});}turn('no');NU.toast(keep.length+' cleared.',{label:'Undo',fn:function(){turn('pending');keep.forEach(function(x){if(x.s)NU.upd('suggestions',x.s.id,{state:'pending',answeredAt:null});else if(x.p)NU.upd('projects',x.p.id,{nextNo:null});});}});}
  return html`<div class="col"><header class="top"><h1>Suggestions</h1></header>
    ${fresh.length?html`<section class=${cx('sec sgs',!fresh.some(ck)&&'nod')}><${SugHead}><span class="sh">To decide<span class="n">${fresh.length}</span></span></${SugHead}><div class="tb">${NU.first(fresh,ck).map(function(x){return html`<${Sug} key=${x.k} x=${x}/>`;})}</div></section>`:html`<p class="empty">Nothing new</p>`}
    ${old.length?html`<section class=${cx('sec sgs nod',!st[0]&&'shut')}><${SugHead} bare=${!st[0]}><button type="button" class="sh" aria-expanded=${st[0]?'true':'false'} onClick=${function(){st[1](!st[0]);}}><span class="ch">${I('down',14)}</span>Older than ${NU.FRESH} days<span class="n">${old.length}</span></button><button type="button" class="tx sm" onClick=${clear}>Clear them</button></${SugHead}>${st[0]?html`<div class="tb">${old.map(function(x){return html`<${Sug} key=${x.k} x=${x}/>`;})}</div>`:null}</section>`:null}</div>`;
}
function monday(k){var n=NU.dnum(k),w=new Date(n*864e5).getUTCDay();return NU.dstr(n-(w+6)%7);}
function weekName(k){var n=(NU.dnum(monday(NU.today()))-NU.dnum(k))/7;return n===0?'This week':n===1?'Last week':'Week of '+NU.fmtDay(k);}
/* One call can have more than one recording: somebody else recorded it too, or it was cut in two. That is one line and counts once.
   Two meetings that only share a name stay two. What a recording is stands in the first sentence of its summary. */
var AGAIN=/\b(second|third|fourth|fifth|another) recording\b/i,PART=/\b(first|second|third|fourth|last) part\b/i;
function calls(all){
  var by={},out=[];
  all.forEach(function(m){var k=NU.dOf(m.at)+'|'+String(m.title||'').trim().toLowerCase();(by[k]=by[k]||[]).push(m);});
  function one(L){
    var len=function(m){return (m.summary||[]).join('').length;},f=function(m){return String((m.summary||[])[0]||'');},ps=L.filter(function(m){return PART.test(f(m));}),re=L.filter(function(m){return AGAIN.test(f(m))&&ps.indexOf(m)<0;}),src=L.filter(function(m){return re.indexOf(m)<0;}),top=src.slice().sort(function(a,b){return len(b)-len(a);})[0]||L[0],seen={},pe=[];
    [top].concat(L).forEach(function(m){(m.people||[]).forEach(function(q){var n=q&&!q.me?String(q.name||q.label||'').replace(/\s+/g,' ').trim():'';if(/^\p{L}[^\d]+$/u.test(n)&&!seen[n]){seen[n]=1;pe.push(n);}});});
    var sum=function(a){return a.reduce(function(n,m){return n+(+m.mins||0);},0);},big=function(a){return Math.max.apply(null,a.map(function(m){return +m.mins||0;}).concat(0));};
    if(src.length>1)src.sort(function(a,b){return /first part/i.test(f(a))?-1:/first part/i.test(f(b))?1:0;});
    return {id:top.id,ids:L.map(function(m){return m.id;}),at:top.at,title:top.title||'A meeting',mins:Math.max(ps.length?sum(src):big(src),big(re)),people:pe,priv:!!top.private,sums:src.map(function(m){return m.summary||[];}),links:src.concat(re).filter(function(m){return NU.recUrl(m.url);}).map(function(m){return {u:NU.recUrl(m.url),mins:+m.mins||0};})};
}
  all.forEach(function(m){
    var k=NU.dOf(m.at)+'|'+String(m.title||'').trim().toLowerCase(),L=by[k];if(!L)return;
    var s0=function(q){var t=String((q.summary||[])[0]||'');return !q.private&&(AGAIN.test(t)||PART.test(t));};
    if(L.length>1&&L.some(s0)){delete by[k];out.push(one(L));}else out.push(one([m]));
});
  return out;
}
/* The tasks of an open meeting: what Claude suggests, what else could be one, and what the user took. */
function MTasks(p){
  var more=NU.moreOf(p.ids),own=NU.tasksOf(p.ids),all=p.rec.concat(more),d=all.some(function(x){return NU.isDate((x.r||{}).when)||NU.sugClock(x);})||own.some(function(t){return t.state!=='done'&&NU.isDate(t.due||t.when);}),l=all.concat(own).some(function(x){return NU.P(x.project);}),G=[['Suggested',p.rec],['Also possible',more],['On your list',own]].filter(function(g){return g[1].length;});
  return G.map(function(g,i){return html`<section class=${cx('sgs','mk',!d&&'nod1',!l&&'nol1')} key=${g[0]}><div class="hd"><h3><span class="sh">${g[0]}<span class="n">${g[1].length}</span></span></h3>${i?null:html`<div class="cs"><span class="th dy">Date</span><span class="th ls">List</span></div><span class="th sa"></span>`}</div>
    <div class="tb">${g[0]==='On your list'?g[1].map(function(t){return html`<${MTask} key=${t.id} t=${t}/>`;}):g[1].map(function(x){return html`<${Sug} key=${x.k} x=${x} bare=${true}/>`;})}</div></section>`;});
}
function MTask(p){
  var t=p.t,pj=NU.P(t.project),d=NU.isDate(t.due||t.when)?dm(t.due||t.when):'',done=t.state==='done',st=done?'Done':NU.waiting(t)?'Waiting':'To do';
  return html`<div class=${cx('sg','own',done&&'dn')}><div class="sl1"><button type="button" class="sgt" title=${t.title} onClick=${function(){NU.open(t.id);}}><span class="ch">${done?I('check',14):null}</span><span>${t.title}</span></button>
    ${narrow()?html`<${Facts} a=${[!done&&d&&{c:'dt',t:d},pj&&{c:'ls1',t:html`<${Emo} p=${pj}/>${pj.name}`}]}/>`:html`<div class="cs"><span class="c dy">${!done&&d?html`<span class="dt">${d}</span>`:null}</span><span class="c ls" title=${pj?pj.name:null}>${pj?html`<${Emo} p=${pj}/><span class="el">${pj.name}</span>`:null}</span></div>`}
    <span class="sa"><span class="c">${st}</span></span></div></div>`;
}
/* Meetings by week: how many, how long, who was there, what is still to decide. */
function Meetings(){
  var st=useState(30),a=calls(NU.all('meetings').filter(function(m){return !m.hidden;}).sort(function(x,y){return String(y.at).localeCompare(String(x.at));})),pts={},W=[],wk={};
  useLayoutEffect(function(){if(!S.mshow)return;var e=document.querySelector('.mt.op');if(e){S.mshow=false;e.scrollIntoView({block:'start'});}});
  NU.sugs().forEach(function(x){if(x.m)(pts[x.m.id]=pts[x.m.id]||[]).push(x);});
  a.forEach(function(m,i){var k=monday(NU.dOf(m.at)||NU.today()),w=wk[k];if(!w){w=wk[k]={k:k,n:0,min:0,a:[]};W.push(w);}w.n++;w.min+=m.mins;if(i<st[0]||m.ids.indexOf(S.mopen)>=0)w.a.push(m);});
  var top=Math.max(60,Math.min(120,Math.max.apply(null,a.map(function(m){return m.mins;}).concat(0))));
  function two(ps){return html`<span class="el">${ps.slice(0,2).map(fn).join(', ')}</span>${ps.length>2?html`<span class="mo"> +${ps.length-2}</span>`:null}`;}
  return html`<div class="col"><header class="top"><h1>Meetings</h1></header>
    ${a.length?W.filter(function(w){return w.a.length;}).map(function(w){return html`<section class="sec mts" key=${w.k}><div class="hd"><h2><span class="sh">${weekName(w.k)}<span class="n">${w.n} ${NU.pl(w.n,'meeting')}${w.min?html`<span class="hrs">, ${hm(w.min)}</span>`:null}</span></span></h2><div class="cs"><span class="th dy">Date</span><span class="th mn">Length</span><span class="th pp">With</span></div><span class="th op1">To decide</span></div>
      <div class="tb">${w.a.map(function(m){var op=m.ids.indexOf(S.mopen)>=0,rec=[].concat.apply([],m.ids.map(function(i){return pts[i]||[];})),ps=m.people;
        return html`<article class=${cx('mt',op&&'op')} key=${m.id}><button type="button" class="mh" aria-expanded=${op?'true':'false'} onClick=${function(){S.mopen=op?null:m.id;NU.changed();}}><b class="el" title=${m.title}>${m.title}</b>${narrow()?html`<${Facts} a=${[{t:dm(NU.dOf(m.at))},m.mins&&{t:hm(m.mins)},ps.length&&{t:two(ps)}]}/>`:html`<span class="cs"><span class="c dy">${dm(NU.dOf(m.at))}</span><span class="c mn">${m.mins?html`<i class="ln1"><i style=${'width:'+Math.min(100,Math.round(100*m.mins/top))+'%'}></i></i><span>${hm(m.mins)}</span>`:null}</span><span class="c pp" title=${ps.join(', ')||null}>${two(ps)}</span></span>`}<span class="c op1">${rec.length||''}</span></button>
          ${op?html`<div class="mb">${ps.length?html`<p class="wth">${ps.join(', ')}</p>`:null}${m.priv?html`<p class="soft">Private. Claude did not read this one.</p>`:html`<${MTasks} ids=${m.ids} rec=${rec}/><h3 class="smh">Summary</h3>`}${m.priv?null:m.sums.map(function(u){return html`<ul>${u.map(function(s){return html`<li>${s}</li>`;})}</ul>`;})}${m.links.length?html`<div class="mls">${m.links.map(function(l,i){return html`<a class="tx sm" href=${l.u} target="_blank" rel="noopener">${I('out',14)}${m.links.length>1?'Recording '+(i+1)+(l.mins?', '+l.mins+' min':''):'Open in Fathom'}</a>`;})}</div>`:null}</div>`:null}</article>`;})}</div></section>`;}):html`<p class="empty">No meetings read yet</p>`}
    ${a.length>st[0]?html`<button type="button" class="tx nl" onClick=${function(){st[1](st[0]+40);}}>Show more</button>`:null}</div>`;
}

/* ---------- done, settings ---------- */
/* What the user finished, eight weeks of it, and then day by day. */
function Weeks(p){
  var k0=NU.dnum(monday(NU.today())),W=[],i,mx=1;for(i=7;i>=0;i--)W.push({k:NU.dstr(k0-7*i),n:0});
  p.a.forEach(function(t){if(t.state!=='done')return;var k=monday(NU.dOf(t.doneAt)||'2000-01-03'),w=W.filter(function(x){return x.k===k;})[0];if(w){w.n++;mx=Math.max(mx,w.n);}});
  return html`<section class="wks" aria-label="Done per week"><h2>Per week</h2><div class="wkb">${W.map(function(w,j){return html`<div class=${cx('w1',j===7&&'on')} title=${weekName(w.k)+': '+w.n+' done'}><b>${w.n||''}</b><i style=${'height:'+(w.n?Math.max(4,Math.round(64*w.n/mx)):1)+'px'}></i><span>${j===7?'This week':NU.fmtDay(w.k)}</span></div>`;})}</div></section>`;
}
function Done(){
  useEffect(function(){if(NU.autoDone().length){NU.autoSeen();}},[]);
  var a=NU.all('tasks').filter(function(t){return t.state!=='open'&&(!S.doneOf||t.project===S.doneOf);}).sort(function(x,y){return String(y.doneAt||'').localeCompare(String(x.doneAt||''));}),G=[],g=null,st=useState(60);
  a.slice(0,st[0]).forEach(function(t){var k=NU.dOf(t.doneAt);if(!g||g.k!==k)G.push(g={k:k,a:[]});g.a.push(t);});
  return html`<div class="col"><header class="top"><h1>Done</h1>${S.doneOf?html`<button type="button" class="chp" title="Show all lists" onClick=${function(){S.doneOf=null;NU.changed();}}><span>${listName(S.doneOf)}</span>${I('x',14)}</button>`:null}</header>
    ${a.length?html`<${Weeks} a=${a}/>`:html`<p class="empty">Nothing ticked off yet</p>`}
    ${G.map(function(g,i){return html`<section class="sec dns" key=${g.k}><div class="hd"><h2><span class="sh">${dm(g.k)||'Earlier'}<span class="n">${g.a.length}</span></span></h2>${i?null:html`<div class="cs"><span class="th by1">Ticked off by</span><span class="th ls">List</span><span class="th ag">Time</span></div>`}</div><div class="tb">${g.a.map(function(t){var pj=NU.P(t.project);return html`<div class="row dn" key=${t.id} onClick=${function(){NU.open(t.id);}}><div class="rin"><${Tick} t=${t}/><div class="tc"><button type="button" class="tt" title=${t.title}>${t.title}</button></div>${narrow()?html`<${Facts} a=${[{t:t.doneAt?hh(t.doneAt):''},t.state==='dropped'?{t:'Removed'}:t.doneBy?{t:'Ticked off by Claude'}:null,pj&&{c:'ls1',t:html`<${Emo} p=${pj}/>${pj.name}`}]}/>`:html`<div class="cs"><span class="c by1" title=${t.doneWhy||null}>${t.state==='dropped'?'Removed':t.doneBy?'Claude':null}</span><span class="c ls">${pj?html`<${Emo} p=${pj}/><span class="el">${pj.name}</span>`:null}</span><span class="c ag">${t.doneAt?hh(t.doneAt):null}</span></div>`}</div></div>`;})}</div></section>`;})}
    ${a.length>st[0]?html`<button type="button" class="tx nl" onClick=${function(){st[1](st[0]+80);}}>Show more</button>`:null}</div>`;
}
function Sw(p){return html`<label class="swr"><span><b>${p.t}</b><span>${p.d}</span></span><input type="checkbox" role="switch" checked=${p.on} onChange=${p.fn}/></label>`;}
function Settings(){
  var item=(NU.get('meta','app')||{}).mondayItemId,ph=S.phone,inst=S.inst,keys=[['Type anywhere','adds a task'],['↑ ↓','move through the list'],['Enter','open the task'],['Space','tick it off'],['⌘ Enter','send, or press its button'],['⌘ K','find something'],['Esc','close']];
  return html`<div class="col set"><header class="top"><h1>Settings</h1></header>
    <${Sw} t="Claude prepares new tasks" d="Looks in mail, calendar, Teams and HubSpot as soon as you add one." on=${S.prep} fn=${function(){S.prep=!S.prep;NU.setMeta('app',{prep:S.prep});NU.changed();}}/>
    <${Sw} t="Sound" d="When you finish or send something." on=${S.sound} fn=${function(){S.sound=!S.sound;NU.ls('nextup.sound',S.sound?'1':'0');NU.changed();if(S.sound)NU.chime();}}/>
    ${NU.okLine()?html`<div class="sr"><span><b>Claude on this device</b><span>${NU.okLine()}</span></span><button type="button" class=${cx('pill',!NU.needOk()&&'plain')} onClick=${NU.manageOk}>${NU.needOk()?'Switch on':'Change'}</button></div>`:null}
    <div class="sr"><span><b>Phone button</b><span>${!item?'Speak a thought on your phone and it lands here. Takes about ten minutes to set up, once.':ph.state==='busy'?'Looking for new notes.':ph.state==='err'?ph.msg:ph.state==='ok'?'Working. Looked at '+NU.fmtT(ph.at)+'.':'What you say to the button on your phone lands here.'}</span></span><span class="two">${item?html`<button type="button" class="pill plain" onClick=${function(){NU.ingest(true);}}>Look now</button>`:null}<button type="button" class=${cx('pill',item&&'plain')} onClick=${function(){NU.go('phone');}}>${item?'Steps':'Set it up'}</button></span></div>
    ${inst==='available'?html`<div class="sr"><span><b>Desktop app</b><span>Its own window and icon on your computer.</span></span><button type="button" class="pill" onClick=${function(){desk.install.request().then(function(r){if(r==='installed'){S.inst='installed';NU.toast('Installing. Look for NEXT Up among your apps.');}NU.changed();}).catch(function(){NU.toast('Installing did not start. Use Install as app in the menu of this artifact.');});}}>Install</button></div>`:inst==='installed'?html`<div class="sr"><span><b>Desktop app</b><span>Installed on this computer.</span></span></div>`:null}
    ${Object.keys(NU.conn).length?html`<div class="sr"><span><b>Needs you</b>${Object.keys(NU.conn).map(function(k){return html`<span>${NU.connSay(k,NU.conn[k])}</span>`;})}</span></div>`:null}
    <h2 class="dh">Keys</h2><dl class="keys">${keys.map(function(k){return html`<div><dt>${k[0]}</dt><dd>${k[1]}</dd></div>`;})}</dl></div>`;
}

/* ---------- the button on the phone: what to do once, with everything to copy ---------- */
var POSTTO='https://api.monday.com/v2';
function Cp(p){return html`<div class="cp"><span class="src">${p.k}</span><code>${p.v}</code><button type="button" class="pill plain" onClick=${function(){copy(p.v,'Copied: '+p.k+'.');}}>Copy</button></div>`;}
function Phone(){
  var app=NU.get('meta','app')||{},item=String(app.mondayItemId||''),an=/android/i.test(navigator.userAgent||''),st=useState(an?'android':'iphone'),os=st[0],v=useState('');
  var gql='mutation ($b: String!) { create_update (item_id: '+(item||'0')+', body: $b) { id } }',body='{"query":"'+gql+'","variables":{"b":"NOTE"}}';
  if(!item)return html`<div class="col set phn"><header class="top"><h1>Phone button</h1></header>
    <p>One press, you speak, and the thought is on your list. First your own inbox has to be made: a private board in monday.com.</p>
    <p>In the Claude chat where you installed NEXT Up, say: <b>Make my phone inbox for NEXT Up.</b> Then come back here.</p>
    <form class="nlf" onSubmit=${function(e){e.preventDefault();var n=v[0].replace(/\D/g,'');if(n.length>5)NU.setMeta('app',{mondayItemId:n});else NU.toast('That is not an item number.');NU.changed();}}><input value=${v[0]} inputmode="numeric" placeholder="Or paste the number of the monday.com item" aria-label="Number of the monday.com item" onInput=${function(e){v[1](e.target.value);}}/><button class="gold">Save</button></form></div>`;
  return html`<div class="col set phn"><header class="top"><h1>Phone button</h1></header>
    <p>Do this once, about ten minutes. Open this page on your phone, so you can copy from here.</p>
    <div class="tabs"><button type="button" class=${os==='iphone'?'on':''} aria-pressed=${os==='iphone'} onClick=${function(){st[1]('iphone');}}>iPhone</button><button type="button" class=${os==='android'?'on':''} aria-pressed=${os==='android'} onClick=${function(){st[1]('android');}}>Android</button></div>
    <h2 class="dh">First, your monday.com key</h2>
    <ol><li>On your computer, open monday.com and click your picture at the top right, then <b>Developers</b>.</li><li>Open <b>API token</b>, press <b>Show</b> and copy it. Do not press Regenerate.</li><li>Get it to your phone in a private note, and delete the note when you are done.</li></ol>
    <p class="fine">The key opens your monday.com, like a password. It stays in the button on your phone. Never put it in a chat, and never share the button with anyone.</p>
    ${os==='iphone'?html`<h2 class="dh">Make the button</h2>
    <ol><li>Open the <b>Shortcuts</b> app, press <b>+</b> and name it NEXT Up.</li>
      <li>Add the action <b>Dictate Text</b>. Open its arrow. Set the language you speak, and Stop Listening to <b>After Pause</b>. Choose On Tap if you like to think while you talk.</li>
      <li>Add the action <b>Get Contents of URL</b> and paste this address:<${Cp} k="Address" v=${POSTTO}/></li>
      <li>Open its arrow. Set Method to <b>POST</b>.</li>
      <li>Under Headers add one. Its name is Authorization. Its value is your monday.com key, with nothing in front.<${Cp} k="Header" v="Authorization"/></li>
      <li>Set Request Body to <b>JSON</b> and add a <b>Text</b> field. Its name is query, and this is its text:<${Cp} k="Text for query" v=${gql}/></li>
      <li>Add a second field of the kind <b>Dictionary</b>. Its name is variables. Inside it add a <b>Text</b> field with the name b, and as its value pick the variable <b>Dictated Text</b>.</li>
      <li>Add the action <b>Show Notification</b> with the text: Saved to NEXT Up.</li>
      <li>Press play and say a test note. Allow the microphone, and choose <b>Always Allow</b> for api.monday.com.</li></ol>
    <h2 class="dh">Put it where your thumb is</h2>
    <ul><li><b>Home Screen.</b> In Shortcuts hold the shortcut, Share, Add to Home Screen.</li>
      <li><b>Action button</b> (iPhone 15 Pro and newer models that have one). Settings, Action Button, swipe to Shortcut, choose NEXT Up.</li>
      <li><b>Back of the phone.</b> Settings, Accessibility, Touch, Back Tap, Double Tap, NEXT Up.</li>
      <li><b>Lock Screen</b> (iOS 18 and newer). Hold the Lock Screen, Customise, take away the torch, add Shortcut, choose NEXT Up.</li></ul>`
    :html`<h2 class="dh">Make the button</h2>
    <ol><li>Install <b>MacroDroid</b> from the Play Store. The free version is enough.</li>
      <li>Press <b>Add Macro</b> and name it NEXT Up.</li>
      <li>Under Triggers press + and search for <b>Shortcut Launched</b>.</li>
      <li>Under Actions press + and search for <b>Voice Input</b>. Set the language you speak. As output make a new text variable with the name note.</li>
      <li>Add the action <b>HTTP Request</b>. Set the method to <b>POST</b> and paste this address:<${Cp} k="Address" v=${POSTTO}/></li>
      <li>Under Header Params add one. Its name is Authorization. Its value is your monday.com key, with nothing in front.<${Cp} k="Header" v="Authorization"/></li>
      <li>Under Content Body choose <b>application/json</b> and paste this text:<${Cp} k="Body" v=${body}/></li>
      <li>In that text take out the word NOTE, but leave the quotes around it. In its place put the variable note, with the button for variables beside the field.</li>
      <li>Add the action <b>Popup Message</b> with the text: Saved to NEXT Up. Then save the macro.</li></ol>
    <h2 class="dh">Put it where your thumb is</h2>
    <ul><li>Hold an empty spot on the home screen, Widgets, MacroDroid, <b>MacroDroid Shortcut</b>, and pick NEXT Up.</li><li>Press it, say a test note and allow the microphone.</li></ul>
    <p class="fine">Names in MacroDroid can differ a little between versions. If a step looks different, send Claude a screenshot.</p>`}
    <h2 class="dh">See if it works</h2>
    <p>Press the button, say something, then press this. Your note has to show up on the list.</p>
    <div class="bt"><button type="button" class="gold" onClick=${function(){NU.ingest(true);}}>Look for my note</button><button type="button" class="tx" onClick=${function(){NU.go('home');}}>To the list</button></div>
    ${S.phone.state==='err'?html`<p class="er">${S.phone.msg}</p>`:S.phone.state==='busy'?html`<p class="fine">Looking.</p>`:null}</div>`;
}

/* ---------- the task beside the list ---------- */
function Pop(p){
  var ref=useRef(null);
  useEffect(function(){function f(e){if(ref.current&&!ref.current.contains(e.target)&&!(e.target.closest&&e.target.closest('.chip'))){S.pop=null;NU.changed();}}document.addEventListener('mousedown',f);return function(){document.removeEventListener('mousedown',f);};},[]);
  return html`<div class="pop" ref=${ref} role="menu">${p.children}</div>`;
}
/* Every list, to put a task on. The same one in the task and on its line. */
function ListMenu(p){
  var t=p.t,nl=useState('');
  return html`<div class="scr">${NU.lists().map(function(l){return html`<button type="button" role="menuitemradio" key=${l.id} aria-checked=${l.id===t.project?'true':'false'} class=${l.id===t.project?'on':''} onClick=${function(){p.pick(l.id);}}><${Emo} p=${l}/><span class="el">${l.name}</span>${l.id===t.project?html`<span class="ck">${I('check',14)}</span>`:null}</button>`;})}</div>${t.project?html`<button type="button" class="mut" onClick=${function(){p.pick(null);}}>No list</button>`:null}<form onSubmit=${function(e){e.preventDefault();if(nl[0].trim()){var n=NU.newList(nl[0]);nl[1]('');p.pick(n);}}}><input value=${nl[0]} placeholder="New list" aria-label="New list" onInput=${function(e){nl[1](e.target.value);}}/></form>`;
}
/* From the line in a table. It lies over the page, because a table cuts off what sticks out of it. Up and down walk through it, a letter jumps. */
function openLists(id,el){if(S.lp&&S.lp.id===id){S.lp=null;NU.changed();return;}var r=el.getBoundingClientRect(),up=r.bottom+430>window.innerHeight&&r.top>window.innerHeight-r.bottom;S.pop=null;S.lp={id:id,el:el,up:up};atLine(S.lp);NU.changed();}
function atLine(l){var r=l.el.getBoundingClientRect(),h=window.innerHeight,x=Math.max(8,Math.min(r.left,window.innerWidth-274)),y=l.up?h-r.top+5:r.bottom+5,ch=x!==l.x||y!==l.y;l.x=x;l.y=y;l.room=(l.up?r.top:h-r.bottom)-128;return ch;}
function shutLists(back){var l=S.lp;if(!l)return;S.lp=null;NU.changed();if(back&&l.el&&l.el.isConnected)l.el.focus();}
function ListAt(){
  var l=S.lp,t=NU.T(l.id),ref=useRef(null);
  useEffect(function(){
    function rs(){shutLists();}function out(e){if(ref.current&&!ref.current.contains(e.target)&&!(l.el&&l.el.contains(e.target)))shutLists();}
    var b=ref.current&&(ref.current.querySelector('.on')||ref.current.querySelector('button'));if(b)b.focus();
    document.addEventListener('mousedown',out);document.addEventListener('scroll',out,true);window.addEventListener('resize',rs);
    return function(){document.removeEventListener('mousedown',out);document.removeEventListener('scroll',out,true);window.removeEventListener('resize',rs);};
  },[l]);
  useLayoutEffect(function(){if(S.lp!==l)return;if(!t||t.state!=='open'||!l.el.isConnected)setTimeout(function(){if(S.lp===l)shutLists();},0);else if(atLine(l))NU.changed();});
  if(!t)return null;
  function key(e){
    if(e.key==='Escape'){e.stopPropagation();shutLists(true);return;}
    if(e.key==='Tab'){shutLists(true);e.preventDefault();return;}
    if(e.metaKey||e.ctrlKey||e.altKey)return;e.stopPropagation();
    var a=Array.prototype.slice.call(ref.current.querySelectorAll('button,input')),i=a.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();a[(i+(e.key==='ArrowDown'?1:-1)+a.length)%a.length].focus();}
    else if(e.key.length===1&&/\S/.test(e.key)&&document.activeElement.tagName!=='INPUT'){var k=e.key.toLowerCase(),f=a.slice(i+1).concat(a).filter(function(b){return b.tagName==='BUTTON'&&(b.querySelector('.el')||b).textContent.trim().toLowerCase().indexOf(k)===0;})[0];if(f)f.focus();}
}
  return html`<div class="pop at" ref=${ref} role="menu" aria-label=${'List for: '+t.title} style=${'left:'+l.x+'px;'+(l.up?'bottom:':'top:')+l.y+'px;--room:'+Math.max(150,l.room)+'px'} onKeyDown=${key}><${ListMenu} t=${t} pick=${function(v){shutLists(true);NU.toList(l.id,v);}}/></div>`;
}
/* Where a task comes from, in two or three words. */
function fromLine(t){var o=NU.origin(t),m=o.meeting,n=o.note;return (m?'Meeting':n?({phone:'Phone note',voice:'Spoken',chat:'Chat'}[n.via]||'Your note'):o.kind==='suggestion'?'Suggested':o.kind==='meeting'?'Meeting':'Added')+', '+NU.fmtDay((m&&m.at)||(n&&n.at)||t.createdAt);}
function Chips(p){
  var t=p.t,id=t.id,pj=NU.P(t.project),d=NU.dateOf(t),wv=useState(''),k=S.pop;
  function tg(n){S.pop=k===n?null:n;NU.changed();}function set(o){S.pop=null;NU.upT(id,o);}
  function day(v){set({due:v,when:v,snoozeUntil:null});}
  var mon=NU.plus(((8-new Date().getDay())%7)||7);
  var cs=S.ctxFor===id,wt=t.waitingOn?'Waiting on '+t.waitingOn+(NU.waiting(t)?', back '+md(NU.backOn(t)):''):'';
  /* What is known stands there with its sign. What is not is a small plus. */
  return html`<div class="chips">
    <button type="button" class=${cx('chip',!d&&'off')} aria-label=${'Date: '+(d?dm(d):'none')} aria-expanded=${k==='date'?'true':'false'} onClick=${function(){tg('date');}}>${I(d?'cal':'plus',15)}<span class=${cx('el',d&&d<NU.today()&&'late')}>${d?dm(d):'Date'}</span></button>
    <button type="button" class=${cx('chip',!pj&&'off')} aria-label=${'List: '+(pj?pj.name:'none')} aria-expanded=${k==='list'?'true':'false'} onClick=${function(){tg('list');}}>${pj?html`<${Emo} p=${pj}/>`:I('plus',15)}<span class="el">${pj?pj.name:'List'}</span></button>
    <button type="button" class=${cx('chip',!wt&&'off')} aria-label=${wt||'Waiting on: nobody'} aria-expanded=${k==='wait'?'true':'false'} onClick=${function(){wv[1](t.waitingOn||'');tg('wait');}}>${I(wt?'people':'plus',15)}<span class="el">${wt&&narrow()?wt.replace(/^(Waiting on \p{Lu}\p{L}+)(?: \p{Lu}[\p{L}'’.-]*)+/u,'$1'):wt||'Waiting on'}</span></button>
    <button type="button" class=${cx('chip cxt',cs&&'on')} aria-expanded=${cs?'true':'false'} title="What this task is about" onClick=${function(){S.pop=null;S.ctxFor=cs?null:id;NU.ctxTap(S.ctxFor?'open':'shut',id);NU.changed();}}><span class="el">${fromLine(t)}</span><span class="ch">${I('down',14)}</span></button>
    ${k==='date'?html`<${Pop}><button type="button" onClick=${function(){day(NU.today());}}>Today</button><button type="button" onClick=${function(){day(NU.plus(1));}}>Tomorrow</button><button type="button" onClick=${function(){day(mon);}}>Monday</button><button type="button" onClick=${function(){day(NU.plus(30));}}>In a month</button><label class="pin">Pick a day<input type="date" value=${d} onChange=${function(e){if(NU.isDate(e.target.value))day(e.target.value);}}/></label>${d?html`<button type="button" class="mut" onClick=${function(){day(null);}}>No date</button>`:null}</${Pop}>`:null}
    ${k==='list'?html`<${Pop}><${ListMenu} t=${t} pick=${function(v){set({project:v});}}/></${Pop}>`:null}
    ${k==='wait'?html`<${Pop}><form onSubmit=${function(e){e.preventDefault();var w=wv[0].trim();set(w?{waitingOn:w,waitSince:NU.iso(),followUp:NU.workday(3),answered:null}:{waitingOn:'',followUp:null,answered:null});}}><input ref=${function(e){if(e&&!e._f){e._f=1;e.focus();}}} value=${wv[0]} placeholder="Who has it now?" aria-label="Who has it now" onInput=${function(e){wv[1](e.target.value);}}/><button class="gold">Save</button></form>${t.waitingOn?html`<label class="pin">Back on<input type="date" value=${NU.backOn(t)} onChange=${function(e){if(NU.isDate(e.target.value))NU.upT(id,{followUp:e.target.value});}}/></label><button type="button" class="mut" onClick=${function(){set({waitingOn:'',followUp:null,answered:null});}}>Not waiting any more</button>`:null}</${Pop}>`:null}</div>`;
}
/* A person with the address when it is outside the company. A name the user knows on another address is called out. */
function Pn(p){var q=p.q;return html`<span class="pn">${q.n||q.a}${q.n&&q.s?html` <span class=${cx('ad',q.u&&'bad')}>${q.a}</span>`:null}${q.c?' (cc)':''}</span>`;}
function Odd(p){return html`${p.a.filter(function(q){return q.u;}).map(function(q){return html`<p class="fine er" key=${q.a}>${NU.oddName(q)} usually writes from ${q.u}.</p>`;})}`;}
function MsgCard(p){
  var t=p.t,id=t.id,m=p.m,x=m.msg,who=NU.goesTo(x),out=S.out[id],gap=NU.sendGap(x),ext=!NU.inApp(x),old=m.id.indexOf('old-')===0||!t.move||t.move.id!==m.id;
  function put(o){var c=NU.move(NU.T(id));if(!c||c.id!==m.id)return;if(old)NU.upT(id,{move:Object.assign(NU.clone(m),{msg:Object.assign(NU.clone(x),o)}),moveAt:NU.iso()});else NU.upT(id,{move:{msg:o}});}
  function typed(){if(S.out[id]&&!S.out[id].live)NU.unsend(id,true);}
  return html`<div class="msg1"><div class=${cx('to',x.reply&&'rp')}>${x.reply?html`<span class="k">${x.all===false?'Reply to':'Reply to all'}</span><span>${x.who.length?who.map(function(q,i){return html`${i?', ':''}<${Pn} q=${q}/>`;}):x.to}${x.who.length>1?html` <button type="button" class="tx sm" onClick=${function(){typed();put({all:x.all===false,draftId:''});}}>${x.all===false?'Everyone instead':'Only '+(String(x.to).split(' ')[0]||NU.replyList(Object.assign({},x,{all:false}))[0].a)}</button>`:null}</span>`
      :html`<span class="k">To</span>${ext?html`<span>${x.to||'choose there'}${x.phone?html` <span class="ad">+${x.phone}</span>`:null}</span>`:html`${x.to?html`<span>${x.to}</span>`:null}<${Grow} key=${m.id+'a'} single=${true} spell=${false} class=${cx('inl',x.to&&'dim')} label="Address" onType=${typed} placeholder="name@company.com" value=${x.addr} onSave=${function(v){put({addr:NU.emails(v).join(', '),draftId:'',chatId:''});}}/>`}`}</div>
    ${x.ch==='email'&&!x.reply&&x.cc?html`<div class="to"><span class="k">Cc</span><${Grow} key=${m.id+'c'} single=${true} spell=${false} class="inl" label="Copy to" onType=${typed} placeholder="name@company.com" value=${x.cc} onSave=${function(v){put({cc:NU.emails(v).join(', '),draftId:''});}}/></div>`:null}
    ${x.ch==='email'&&!x.reply?html`<div class="to"><span class="k">Subject</span><${Grow} key=${m.id+'s'} single=${true} class="inl" label="Subject" onType=${typed} placeholder="Subject" value=${x.subject} onSave=${function(v){put({subject:v.trim(),draftId:''});}}/></div>`:x.reply?html`<div class="to"><span class="k">Subject</span><span>${x.subject}</span></div>`:null}
    <${Grow} key=${m.id+'b'} class="body" onType=${typed} label="The message" value=${x.body} rows=${3} onSave=${function(v){put(Object.assign({body:v,draftId:''},x.was||v===x.body?{}:{was:x.body}));}}/>
    <${Odd} a=${who}/>${x.left?html`<p class="fine er">One person in this mail was left out. The address has unusual letters.</p>`:null}
    ${ext||out?null:html`<p class="fine">From ${NU.me.emails[0]||'your work address'}${x.then==='wait'?', then the task waits for the answer':''}</p>`}
    <div class="bt act">${NU.errOf(id,m)?html`<p class="er" role="alert">${NU.errOf(id,m)}</p>`:null}${NU.askedFor(id,m)?html`<span class="soft">Did it go?</span><button type="button" class="gold" onClick=${function(){NU.wentOut(id);}}>Yes, sent</button><button type="button" class="tx" onClick=${function(){delete S.asked[id];NU.changed();}}>Not yet</button>`
      :out?out.live?html`<span class="soft">On its way<${Dots}/></span>`:html`<button type="button" class="line" onClick=${function(){NU.unsend(id);}}>Undo</button>`
      :html`${ext?html`<a class="gold" href=${NU.outUrl(x)} target="_blank" rel="noopener" onClick=${function(){if(x.ch==='linkedin')copy(x.body,'Copied. Paste it in LinkedIn.');NU.opened(id);}}>${NU.label(m)}</a>`:NU.draftAt(id,x)?html`<a class="gold" href=${NU.draftAt(id,x)} target="_blank" rel="noopener" onClick=${function(){NU.opened(id);}}>Open the draft</a>`:html`<button type="button" class="gold" title="⌘ Enter" onClick=${function(){if(document.activeElement)document.activeElement.blur();setTimeout(function(){NU.take(id);},0);}}>${x.reply?'Send the reply':'Send'}</button>`}<button type="button" class="tx" onClick=${function(){copy(x.body);}}>Copy</button><button type="button" class="tx" onClick=${function(){NU.noMove(id,m);if(NU.next)NU.next(id);}}>Not this</button>`}</div></div>`;
}
function kindName(m){
  switch(m.kind){
    case 'message':return (m.msg.reply?'Reply by ':'')+(m.msg.reply?NU.CH[m.msg.ch].replace(/^Email$/,'email'):NU.CH[m.msg.ch]);
    case 'ask':return 'Question';case 'read':return m.doc.title||'To read';case 'done':return 'Looks done';case 'invite':return 'Invitation';case 'event':return 'Meeting';
    case 'link':return 'Link';case 'steps':return 'Steps';case 'wait':return 'Wait';case 'change':return 'Change';case 'back':return m.answered?'Answered':'No answer yet';
}
  return 'Next step';
}
/* When a task that waits comes back: the day Claude proposes with its reason, three others, and any day the user likes. */
function Later(p){
  var t=p.t,id=t.id,l=p.day>NU.today()?{day:p.day,why:'Proposed'}:NU.laterDay(t),b=!l&&S.later[id],own=useState(''),top=useRef(null),first=useRef(null),few=[1,3,5,10,15].map(function(n){return NU.workday(n);}).filter(function(d){return !/-(12-25|01-01)$/.test(d);});
  if(!l&&!b)l={day:few[1],why:'A few working days'};
  /* The other days are chosen once. When the proposal comes later, no line moves away under the user's finger. */
  if(!first.current)first.current=few.filter(function(d){return d!==(l?l.day:few[1]);}).slice(0,3);var alt=first.current;
  useEffect(function(){var e=top.current;if(e&&e.scrollIntoView)e.scrollIntoView({block:'nearest'});},[]);
  function pick(d){S.laterFor=null;p.pick(d);}
  function line(d,why,now){var n=NU.dnum(d)-NU.dnum(NU.today());return html`<button type="button" class=${cx('bkd',now&&'now')} key=${(now?'p':'')+d} onClick=${function(){pick(d);}}><b>${dm(d)}</b><span class="n">${n===1?'1 day':n+' days'}</span><span class="y">${why}</span></button>`;}
  return html`<div class="lat" role="group" aria-label="When it comes back" ref=${top}><h4>Comes back</h4>
    <div class="lt0">${l?line(l.day,l.why||'Proposed',true):html`<div class="bkd wt" role="status"><span class="y">Claude looks for the right day<${Dots}/></span></div>`}</div>
    ${alt.map(function(d){return line(d,'');})}
    <div class="bkd own"><label>Another day<input type="date" value=${own[0]} min=${NU.plus(1)} aria-label="Another day" onInput=${function(e){own[1](e.target.value);}}/></label>${NU.isDate(own[0])&&own[0]>NU.today()?html`<button type="button" class="pill" onClick=${function(){pick(own[0]);}}>${dm(own[0])}</button>`:null}</div></div>`;
}
/* The user's own answer to a question. */
function Own(p){
  var id=p.id,k='a:'+id,v=NU.draft(k);
  function set(x){NU.setDraft(k,x);}
  useEffect(function(){NU.draftBack(k);},[]);
  function go(e){e.preventDefault();var x=NU.draft(k).trim();if(!x)return;hush('fr'+id);
    NU.whenReady(id,function(){var y=NU.draft(k).trim();if(!y||(NU.move(NU.T(id))||{}).kind!=='ask')return;NU.draftSent(k,id);NU.take(id,y);});}
  return html`<form class="fr" onSubmit=${go}><input value=${v} placeholder="Or answer in your own words" aria-label="Answer in your own words" onInput=${function(e){set(e.target.value);}}/><${Mic} k=${'fr'+id} sm=${true} get=${function(){return NU.draft(k);}} set=${set}/>${v.trim()?html`<button class="send" aria-label="Answer">${I('up')}</button>`:null}</form>`;
}
function MoveCard(p){
  var t=p.t,id=t.id,b=S.busy[id],m=NU.move(t),aw=NU.away(t),lt=S.laterFor===id;
  useEffect(function(){if(m&&m.kind==='back')NU.propose(id);},[id,m&&m.kind==='back'?NU.laterKey(t):'',S.okRead]);
  if(b)return html`<div class="card busy" role="status"><p>${b.what}<${Dots}/></p><button type="button" class="tx" onClick=${b.stop}>Stop</button></div>`;
  if(!m&&!aw&&t.moveNote&&t.state==='open')return html`<p class="soft nn1">Claude looked${t.moveAt?' on '+NU.fmtDay(t.moveAt):''}. ${t.moveNote}</p>`;
  if(!m)return aw?html`<div class="card"><p>${aw.status==='working'?'Claude is working on it, on your Mac.':'Handed to Claude on your Mac at '+NU.fmtT(aw.since)+'.'}</p><p class="fine">Runs while your Mac is on. The answer lands here.</p><div class="bt act"><button type="button" class="tx" onClick=${function(){NU.upT(id,{claude:{status:'none',auto:true,full:false}});}}>Take it back</button></div></div>`:null;
  var no=m.kind==='back'?html`<button type="button" class="tx" aria-expanded=${lt?'true':'false'} onClick=${function(){S.laterFor=lt?null:id;if(!lt)NU.propose(id,true);NU.changed();}}>Wait longer</button>`:html`<button type="button" class="tx" onClick=${function(){NU.noMove(id,m);NU.next(id);}}>Not this</button>`,body=null,out=S.out[id];
  if(m.kind==='message')body=html`<${MsgCard} t=${t} m=${m}/>`;
  else if(m.kind==='ask')body=html`<div class="opts">${m.ask.opts.map(function(o){return html`<button type="button" class="pill plain lg" onClick=${function(){NU.whenReady(id,function(){if((NU.move(NU.T(id))||{}).kind==='ask')NU.take(id,o);});}}>${o}</button>`;})}</div><${Own} id=${id} key=${'a'+id}/>`;
  else if(m.kind==='invite')body=html`<div class="evb"><b>${m.inv.title}</b><span>${m.inv.start?NU.fmtT(m.inv.start)+(m.inv.end?' to '+NU.fmtT(m.inv.end).split(' ').pop():''):''}${m.inv.who?', from '+m.inv.who:''}</span></div>${NU.errOf(id,m)?html`<p class="er">${NU.errOf(id,m)}</p>`:null}<div class="bt act">${out?html`<span class="soft">${out.live?'Answering':'In a moment'}<${Dots}/></span>`:html`<button type="button" class="gold" onClick=${function(){NU.invite(id,'accept');}}>Accept</button><button type="button" class="line" onClick=${function(){NU.invite(id,'tentative');}}>Maybe</button><button type="button" class="line" onClick=${function(){NU.invite(id,'decline');}}>Decline</button>${m.inv.link?html`<${Lk} c="tx" u=${m.inv.link} t=${site(m.inv.link)?'Open':'Open in Outlook'}/>`:null}${no}`}</div>`;
  else if(m.kind==='event')body=html`<div class="evb"><b>${m.ev.title}</b><span>${NU.fmtT(NU.evAt(m.ev,'start'))}${m.ev.end?' to '+NU.fmtT(NU.evAt(m.ev,'end')).split(' ').pop():''}${m.ev.with.length?html`, with ${NU.guests(m.ev).map(function(q,i){return html`${i?', ':''}<${Pn} q=${q}/>`;})}`:m.ev.names?', with '+m.ev.names:''}</span>${m.ev.body?html`<span>${m.ev.body}</span>`:null}</div>${NU.errOf(id,m)?html`<p class="er">${NU.errOf(id,m)}</p>`:null}<div class="bt act">${out?html`<span class="soft">On its way<${Dots}/></span>`:html`<button type="button" class="gold" onClick=${function(){NU.take(id);}}>${NU.label(m)}</button>${no}`}</div>`;
  else if(m.kind==='read')body=html`<div class=${cx('doc',!S.wide&&m.doc.text.length>900&&'cut')}><${Md} text=${m.doc.text}/></div>${!S.wide&&m.doc.text.length>900?html`<button type="button" class="tx" onClick=${function(){S.wide=true;NU.changed();}}>Read all of it</button>`:null}${m.doc.links.length?html`<ul class="lks">${m.doc.links.map(function(l){return html`<li><${Lk} u=${l.u} t=${l.t}/></li>`;})}</ul>`:null}<div class="bt act"><button type="button" class="gold" onClick=${function(){S.wide=false;NU.gotIt(id);}}>Got it</button><button type="button" class="tx" onClick=${function(){copy(m.doc.text);}}>Copy</button>${dl?html`<button type="button" class="tx" onClick=${function(){save(NU.slug(m.doc.title)+'.md',m.doc.text);}}>Save as a file</button>`:null}</div>`;
  else if(m.kind==='steps')body=html`<ul class="pre">${m.steps.map(function(s){return html`<li>${s}</li>`;})}</ul><div class="bt act"><button type="button" class="gold" onClick=${function(){NU.take(id);}}>Add steps</button>${no}</div>`;
  /* The user sees all of the job before the user says yes to it. */
  else if(m.kind==='link')body=html`<div class="bt act"><a class="gold" href=${m.link.u} title=${m.link.u} target="_blank" rel="noopener">${m.link.t||'Open'}</a>${no}${site(m.link.u)?html`<span class="soft">Opens ${site(m.link.u)}</span>`:null}</div>`;
  else if(m.kind==='done')body=html`<div class="bt act"><button type="button" class="gold" onClick=${function(e){tick(id,e.currentTarget);}}>Tick it off</button>${no}</div>`;
  else if(m.kind==='wait')body=html`<p class="soft">Leaves your list and comes back ${NU.fmtD(m.wait.until)}${m.wait.addr?', or when they answer by mail':''}.</p>${lt?html`<${Later} t=${t} day=${m.wait.until} pick=${function(d){NU.take(id,d);}}/>`:null}<div class="bt act"><button type="button" class="gold" onClick=${function(){NU.take(id);}}>Park it</button><button type="button" class="tx" aria-expanded=${lt?'true':'false'} onClick=${function(){S.laterFor=lt?null:id;NU.changed();}}>Another day</button>${no}</div>`;
  else if(m.kind==='change')body=html`<p class="chg">${m.patch.title?html`<span>Title: <b>${m.patch.title}</b></span>`:null}${m.patch.due?html`<span>Date: <b>${NU.fmtD(m.patch.due)}</b></span>`:null}${m.patch.project?html`<span>List: <b>${listName(m.patch.project)}</b></span>`:null}${m.patch.waitingOn?html`<span>Waiting on: <b>${m.patch.waitingOn}</b></span>`:null}</p><div class="bt act"><button type="button" class="gold" onClick=${function(){NU.take(id);}}>Change it</button>${no}</div>`;
  else if(m.kind==='back')body=html`${lt?html`<${Later} t=${t} pick=${function(d){NU.noMove(id,m,null,d);NU.next(id);}}/>`:null}<div class="bt act"><button type="button" class="gold" onClick=${function(){NU.take(id);}}>${NU.label(m)}</button><button type="button" class="line" onClick=${function(){NU.upT(id,{waitingOn:'',followUp:null,answered:null});}}>I have it back</button>${no}</div>`;
  return html`<div class=${'card ready k-'+m.kind}><div class="kh">${I(stepOf(m).ic,16)}<b>${kindName(m)}</b>${m.at&&m.kind!=='back'?html`<span title="Prepared">${NU.fmtDay(m.at)}</span>`:null}</div><p class="say">${m.kind==='ask'?m.ask.q:m.say}</p>${m.from&&m.from.length?html`<p class="src">${m.from.join('. ')}</p>`:null}${body}</div>`;
}
function Steps(p){
  var t=p.t,id=t.id,a=NU.steps(t),su=useState(''),sv=useRef(''),st=[su[0],function(v){sv.current=v;su[1](v);}],dr=useRef(null);
  function put(x){NU.upT(id,{steps:x});}
  function add(v){onward('st'+id);var n=NU.parseSteps(v);if(n.length)put(NU.steps(NU.T(id)).concat(n));st[1]('');}
  if(!a.length&&!p.open)return null;
  return html`<section class="steps"><h3>Steps${NU.stepLine(t)?html`<span class="n">${NU.stepLine(t)}</span><span class="sp"><i style=${'--p:'+Math.round(100*NU.stepLine(t).split('/')[0]/NU.stepLine(t).split('/')[1])+'%'}></i></span>`:null}</h3>
    ${a.map(function(s,i){return s.h?html`<div class="sth" key=${s.id}><${Grow} single=${true} class="stt" label="Heading" value=${s.text} onSave=${function(v){var x=NU.clone(a);if(v.trim())x[i].text=v.trim();else x.splice(i,1);put(x);}}/></div>`:html`<div class=${cx('st1',s.done&&'ok')} key=${s.id} draggable=${!narrow()} onDragStart=${function(e){dr.current=i;e.stopPropagation();}} onDragOver=${function(e){if(dr.current!=null)e.preventDefault();}} onDrop=${function(e){e.stopPropagation();e.preventDefault();var f=dr.current;dr.current=null;if(f==null||f===i)return;var x=NU.clone(a),m=x.splice(f,1)[0];x.splice(i,0,m);put(x);}}>
      <button type="button" class=${cx('tick sm',s.done&&'on')} aria-label=${(s.done?'Not done: ':'Done: ')+s.text} onClick=${function(e){var x=NU.clone(a);x[i].done=!s.done;put(x);if(!s.done)NU.chime();}}>${I('check',11)}</button>
      <${Grow} single=${true} class="stt" label="Step" value=${s.text} onSave=${function(v){var x=NU.clone(NU.steps(NU.T(id))),j=x.findIndex(function(q){return q.id===s.id;});if(j<0)return;if(v.trim())x[j].text=v.trim();else x.splice(j,1);put(x);}}/><button type="button" class="ib sm rm" aria-label=${'Remove '+s.text} onClick=${function(){put(a.filter(function(q){return q.id!==s.id;}));NU.toast('Step removed.',{label:'Undo',fn:function(){put(a);}});}}>${I('x',14)}</button></div>`;})}
    <div class="st1 new"><span class="tick sm"></span><input id="step-new" value=${st[0]} placeholder=${a.length?'Next step':'First step. Paste a whole list if you have one.'} aria-label="Add a step" onInput=${function(e){st[1](e.target.value);}} onPaste=${function(e){var v=(e.clipboardData||{getData:function(){return '';}}).getData('text');if(/\n/.test(v)){e.preventDefault();add(v);}}} onKeyDown=${function(e){if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add(st[0]);}}} onBlur=${function(e){if(e.relatedTarget&&e.relatedTarget.classList&&e.relatedTarget.classList.contains('mic'))return;if(st[0].trim())add(st[0]);}}/><${Mic} k=${'st'+id} sm=${true} get=${function(){return sv.current;}} set=${st[1]}/></div></section>`;
}
var OKT={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',mp4:'video/mp4',webm:'video/webm',pdf:'application/pdf',csv:'text/csv',md:'text/markdown',json:'application/json',txt:'text/plain'};
function addFiles(id,list){
  if(!assets){NU.toast('Files cannot be added in this view.');return;}
  Array.prototype.slice.call(list||[],0,6).forEach(function(f){
    if(f.size>20*1048576){NU.toast(f.name+' is over 20 MB. That is too large here.');return;}
    var ext=(f.name.split('.').pop()||'').toLowerCase(),ty=f.type||OKT[ext]||'',it={name:(f.name||'file').slice(0,120),size:f.size,type:ty},p;S.live['f'+id]=(S.live['f'+id]||0)+1;NU.changed();
    try{p=Promise.resolve(assets.upload(f,ty?{type:ty}:undefined));}catch(e){p=Promise.reject(e);}
    p.then(function(r){it.id=r.id;var t=NU.T(id);NU.upT(id,{files:((t&&t.files)||[]).concat([it])});},function(e){NU.toast(e&&e.code==='unsupported_type'&&e.message?String(e.message):'Could not add '+f.name+(e&&e.code?' ('+e.code+')':'')+'.',{ms:8000});}).then(function(){S.live['f'+id]--;if(!S.live['f'+id])delete S.live['f'+id];NU.changed();});
});
}
function fName(f){var u=!f.id&&NU.url(f.url);return u&&site(u)?html`${f.name} <span class="ad">${site(u)}</span>`:f.name;}
function openFile(f){
  if(f.text!=null){S.reader={title:f.name,text:String(f.text)};NU.changed();return;}
  if(!f.id){if(NU.url(f.url))window.open(f.url,'_blank','noopener');return;}
  fetch('/_blob/'+f.id).then(function(r){if(!r.ok)throw 0;return f.b64?r.text().then(function(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;}):r.blob();}).then(function(d){save(f.name||'file',d);},function(){NU.toast('The file could not be read.');});
}
function Earlier(p){
  var a=(S.thread[p.t.id]||[]).filter(function(m){return m.text||(m.files||[]).length||m.send;}).slice().reverse(),st=useState(false),W={me:'You',claude:'Claude',app:'Done'};
  if(!a.length)return null;
  return html`<section class="ear"><button type="button" class="tx" aria-expanded=${st[0]?'true':'false'} onClick=${function(){st[1](!st[0]);}}>${st[0]?'Hide what was said before':a.length+' earlier '+NU.pl(a.length,'message')}</button>
    ${st[0]?a.map(function(m){return html`<div class=${cx('em',m.by)} key=${m.id}><span class="src">${W[m.by]||'Claude'}, ${NU.fmtT(m.t)}</span>${m.text?html`<${Md} text=${NU.short(m.text,2500)}/>`:null}${m.send?html`<p class="quo">${NU.short(m.send.body,900)}</p>`:null}${(m.files||[]).map(function(f){return html`<button type="button" class="fl" onClick=${function(){openFile(f);}}>${I('file',15)}${fName(f)}</button>`;})}</div>`;}):null}</section>`;
}
function Tell(p){
  var t=p.t,id=t.id,k='tell'+id,v=NU.draft(id),ref=useRef(null),fi=useRef(null),b=S.busy[id];
  function set(x){NU.setDraft(id,x);}
  useEffect(function(){NU.draftBack(id);},[]);
  useLayoutEffect(function(){var e=ref.current;if(!e)return;e.style.height='auto';e.style.height=Math.min(e.scrollHeight,190)+'px';});
  function go(){var x=NU.draft(id).trim();if(!x||S.busy[id])return;hush(k);NU.whenReady(id,function(){var y=NU.draft(id).trim();if(!y)return;NU.draftSent(id,id);NU.solve(id,y);});}
  return html`<div class="tell">${v||b||S.run||!NU.hasClaude()||NU.move(t)?null:html`<div class="qk"><button type="button" class="line" onClick=${function(){NU.solve(id,'',{hint:'Look again with fresh eyes. Find what has happened and hand ~N~ the move that finishes this.'});}}>Solve it</button><button type="button" class="line" onClick=${function(){NU.solve(id,'',{hint:'~N~ wants this broken into steps. Look up what you need, then answer with the kind "steps".'});}}>Break into steps</button></div>`}
    <div class=${cx('add tl',v&&'has')}><textarea ref=${ref} id="tell" rows="1" value=${v} placeholder="Tell Claude what to do" aria-label="Tell Claude what to do" onPaste=${function(e){var c=e.clipboardData;if(c&&c.files&&c.files.length){e.preventDefault();addFiles(id,c.files);}}} onInput=${function(e){set(e.target.value);}} onKeyDown=${function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();go();}else if(e.key==='Escape'){e.stopPropagation();e.target.blur();}}}/>
      ${assets?html`<button type="button" class="ib" title="Add a file" aria-label="Add a file" onClick=${function(){fi.current.click();}}>${I('clip')}</button><input ref=${fi} type="file" multiple hidden onChange=${function(e){addFiles(id,e.target.files);e.target.value='';}}/>`:null}
      <${Mic} k=${k} get=${function(){return NU.draft(id);}} set=${set}/>${v.trim()?html`<button type="button" class="send" aria-label="Tell Claude" disabled=${!!b} onClick=${go}>${I('up')}</button>`:null}</div></div>`;
}
/* Context: what the task is about. First what is already here, at once. Claude reads up only when the user asks for it. */
function About(p){
  var t=p.t,id=t.id,o=NU.origin(t),m=o.meeting,n=o.note,a=t.about&&(t.about.what||t.about.now)?t.about:null,b=S.about[id],L=[];
  function row(k,v){L.push(html`<div class="cx1"><dt>${k}</dt><dd>${v}</dd></div>`);}
  if(m){row('From',html`The meeting "${NU.short(m.title,80)}"${m.at?', '+NU.fmtDay(m.at):''}${m.url?html` <a href=${m.url} target="_blank" rel="noopener">Open the recording</a>`:null}`);if(m.why)row('Agreed',m.why);if(m.quote)row('Said',html`"${NU.short(m.quote,400)}"${m.who?html` <span class="src">${m.who}${m.mark?', at '+m.mark:''}</span>`:null}`);}
  else if(n){row('From',(n.via==='phone'?'Your phone note':n.via==='voice'?'What you said':n.via==='chat'?'A chat with Claude':'Your note')+(n.at?', '+NU.fmtDay(n.at):''));if(n.many||NU.clean(n.text)!==NU.clean(t.title))row('Note',html`<span class="quo">${NU.short(n.text,900)}</span>`);}
  else row('From',(o.kind==='suggestion'?'Claude suggested it':'Added')+', '+NU.fmtDay(t.createdAt));
  var w=String(t.words||'').trim();if(!n&&w&&NU.clean(w)!==NU.clean(t.title)&&!(m&&NU.clean(w)===NU.clean(m.quote)))row('Note',html`<span class="quo">${NU.short(w,900)}</span>`);
  if(t.why&&!(m&&m.why===NU.clean(t.why)))row('Why',t.why);
  return html`<section class="cx" aria-label="Context"><dl>${L}${a?html`<div class="cx2">${a.what?html`<div class="cx1"><dt>What</dt><dd>${a.what}</dd></div>`:null}${a.now?html`<div class="cx1"><dt>Now</dt><dd>${a.now}</dd></div>`:null}${a.todo?html`<div class="cx1"><dt>To do</dt><dd><b>${a.todo}</b></dd></div>`:null}<p class="src">Claude read up ${NU.fmtDay(a.at)}${(a.from||[]).length?': '+a.from.join(', '):''}</p></div>`:null}</dl>
    ${b?html`<p class="soft cxb">${b.what}<${Dots}/> <button type="button" class="tx sm" onClick=${b.stop}>Stop</button></p>`:NU.hasClaude()&&t.state==='open'?html`<button type="button" class="line cxa" onClick=${function(){NU.about(id);}}>${a?'Read up again':'Let Claude read up on it'}</button>`:null}</section>`;
}
function Pane(){
  var t=NU.T(S.sel),st=useState({}),op=st[0];
  if(S.reader)return html`<aside class="pane wide" aria-label=${S.reader.title}><div class="ph"><button type="button" class="ib" aria-label="Back to the task" onClick=${function(){S.reader=null;NU.changed();}}>${I('back')}</button><b class="rt">${S.reader.title}</b><button type="button" class="tx" onClick=${function(){copy(S.reader.text);}}>Copy</button></div><div class="pb"><${Md} text=${S.reader.text}/></div></aside>`;
  if(!t)return html`<aside class="pane"><div class="ph"><span></span><button type="button" class="ib" aria-label="Close" onClick=${NU.close}>${I('x')}</button></div><div class="pb"><p class="empty">${S.loaded.tasks&&S.loaded.closed?'This task is not here any more.':'Opening the task.'}</p></div></aside>`;
  var id=t.id,run=S.run,showSteps=NU.steps(t).length>0||op.steps===id,showNotes=!!t.notes||op.notes===id,wide=S.wide&&(NU.move(t)||{}).kind==='read',up=S.live['f'+id];
  return html`<aside class=${cx('pane',wide&&'wide')} aria-label=${t.title} onDragOver=${function(e){if(!S.drag&&e.dataTransfer&&Array.prototype.indexOf.call(e.dataTransfer.types||[],'Files')>=0)e.preventDefault();}} onDrop=${function(e){var f=e.dataTransfer&&e.dataTransfer.files;if(!S.drag&&f&&f.length){e.preventDefault();addFiles(id,f);}}}>
    <div class="ph">${narrow()?html`<button type="button" class="ib" aria-label="Back to the list" onClick=${NU.close}>${I('back')}</button>`:null}<${Tick} t=${t} big=${true}/>${t.state==='open'?html`<button type="button" class=${cx('tdy',t.today&&'on')} aria-pressed=${t.today?'true':'false'} onClick=${function(){NU.star(id);}}>${I('star',15)}Today</button>`:null}<span class="rn">${run?run.i+1+' of '+run.n:''}</span>${run?html`<button type="button" class="line" onClick=${function(){NU.next(id);}}>Skip</button>`:html`<button type="button" class="ib" aria-label="Remove this task" title="Remove this task" onClick=${function(){NU.dropTask(id);NU.close();}}>${I('bin')}</button>`}
      ${narrow()?null:html`<button type="button" class="ib" aria-label="Close" title="Close" onClick=${NU.close}>${I('x')}</button>`}</div>
    <div class="pb" key=${id}><${Grow} single=${true} class="tl1" label="Title" value=${t.title} onSave=${function(v){v=v.replace(/\s+/g,' ').trim();if(v)NU.upT(id,{title:v.slice(0,300)});}}/>
      <${Chips} t=${t}/>${t.state==='done'&&t.doneBy?html`<div class="card auto"><p class="say">Claude ticked this off${t.doneAt?' on '+NU.fmtDay(t.doneAt):''}.</p>${t.doneWhy?html`<p class="src">${t.doneWhy}</p>`:null}<div class="bt"><button type="button" class="line" onClick=${function(){NU.reopen(id);}}>Not done, open it again</button></div></div>`:null}
      ${S.ctxFor===id?html`<${Safe} v=${t.updatedAt}><${About} t=${t}/></${Safe}>`:null}<${Safe} v=${t.updatedAt}><${MoveCard} t=${t}/></${Safe}>
      ${showSteps?html`<${Steps} t=${t} open=${true}/>`:null}
      ${showNotes?html`<section class="notes"><h3>Notes</h3><${Grow} class="nt" label="Notes" placeholder="Anything to remember" value=${t.notes||''} rows=${2} onSave=${function(v){NU.upT(id,{notes:v});}}/></section>`:null}
      ${(t.files||[]).length||up?html`<section class="fls"><h3>Files</h3>${(t.files||[]).map(function(f,i){return html`<span class="flw"><button type="button" class="fl" onClick=${function(){openFile(f);}}>${I('file',15)}${fName(f)}</button><button type="button" class="ib sm" aria-label=${'Remove '+f.name} onClick=${function(){NU.upT(id,{files:t.files.filter(function(q,j){return j!==i;})});}}>${I('x',13)}</button></span>`;})}${up?html`<span class="soft">Adding<${Dots}/></span>`:null}</section>`:null}
      ${showSteps&&showNotes?null:html`<div class="more">${showSteps?null:html`<button type="button" class="tx" onClick=${function(){st[1](Object.assign({},op,{steps:id}));setTimeout(function(){var e=document.getElementById('step-new');if(e)e.focus();},30);}}>${I('plus',15)} Steps</button>`}${showNotes?null:html`<button type="button" class="tx" onClick=${function(){st[1](Object.assign({},op,{notes:id}));setTimeout(function(){var e=document.querySelector('.nt');if(e)e.focus();},30);}}>${I('plus',15)} Notes</button>`}</div>`}
      <${Earlier} t=${t} key=${'e'+id}/></div>
    ${t.state==='open'?html`<${Tell} t=${t} key=${'t'+id}/>`:null}</aside>`;
}

/* ---------- finding things ---------- */
function Find(){
  var ref=useRef(null),st=useState(0),i=st[0],q=S.q.toLowerCase().trim(),w=q.split(/\s+/).filter(Boolean),hit=function(s){s=String(s||'').toLowerCase();return w.every(function(x){return s.indexOf(x)>=0;});},res=[];
  useEffect(function(){if(ref.current)ref.current.focus();},[]);
  if(q){
    NU.lists().filter(function(p){return hit(p.name);}).slice(0,5).forEach(function(p){res.push({k:'p'+p.id,ic:p.icon,t:p.name,s:NU.count(p.id)+' open',f:function(){NU.go('p',p.id);}});});
    NU.all('tasks').filter(function(t){return hit(t.title+' '+(t.words||'')+' '+(t.notes||'')+' '+NU.steps(t).map(function(x){return x.text;}).join(' '));}).sort(function(a,b){return (a.state==='open'?0:1)-(b.state==='open'?0:1)||NU.newest(a,b);}).slice(0,14).forEach(function(t){res.push({k:t.id,t:t.title,s:t.state==='open'?listName(t.project):'Done '+NU.fmtDay(t.doneAt),d:t.state!=='open',f:function(){NU.open(t.id);}});});
    calls(NU.all('meetings').filter(function(m){return !m.hidden&&!m.private;}).sort(function(a,b){return String(b.at).localeCompare(String(a.at));})).filter(function(m){return hit(m.title+' '+m.people.join(' ')+' '+[].concat.apply([],m.sums).join(' '));}).slice(0,5).forEach(function(m){res.push({k:m.id,t:m.title,s:'Meeting, '+NU.fmtDay(m.at),f:function(){S.mopen=m.id;S.mshow=true;NU.go('meetings');}});});
    if(!res.length)res.push({k:'add',t:'Add "'+NU.short(S.q,60)+'" as a task',s:'',f:function(){var v=S.q;S.q='';S.search=false;NU.go('home');NU.capture(v);}});
}
  var n=Math.min(i,Math.max(0,res.length-1));
  return html`<div class="ov" onMouseDown=${function(e){if(e.target===e.currentTarget){S.search=false;NU.changed();}}}><div class="fd" role="dialog" aria-label="Find"><div class="fi">${I('find')}<input ref=${ref} value=${S.q} placeholder="Find a task, a list or a meeting" aria-label="Find" onInput=${function(e){S.q=e.target.value;st[1](0);NU.changed();}} onKeyDown=${function(e){if(e.key==='ArrowDown'){e.preventDefault();st[1](Math.min(n+1,res.length-1));}else if(e.key==='ArrowUp'){e.preventDefault();st[1](Math.max(0,n-1));}else if(e.key==='Enter'&&res[n]){e.preventDefault();S.search=false;res[n].f();}else if(e.key==='Escape'){e.stopPropagation();S.search=false;NU.changed();}}}/><button type="button" class="ib" aria-label="Close" onClick=${function(){S.search=false;NU.changed();}}>${I('x')}</button></div>
    <div class="fr1">${res.map(function(r,j){return html`<button type="button" key=${r.k} class=${cx(j===n&&'on',r.d&&'dn')} onClick=${function(){S.search=false;r.f();}}><span>${r.ic?r.ic+' ':''}${r.t}</span><span class="src">${r.s}</span></button>`;})}</div></div></div>`;
}

/* ---------- the frame ---------- */
function Nav(p){var on=S.view===p.v&&(p.v!=='p'||S.arg===p.a),d=S.drag&&p.drop;return html`<button type="button" class=${cx('nv',on&&'on',d&&S.drag.nav===p.a&&'dr')} aria-current=${on?'page':null} onClick=${function(){if(p.v==='done')S.doneOf=null;NU.go(p.v,p.a);}} onDragOver=${function(e){if(!S.drag||!p.drop)return;e.preventDefault();if(S.drag.nav!==p.a){S.drag.nav=p.a;S.drag.over=null;NU.changed();}}} onDragLeave=${function(){if(S.drag&&S.drag.nav===p.a){S.drag.nav=null;NU.changed();}}} onDrop=${function(e){if(!S.drag||!p.drop)return;e.preventDefault();var id=S.drag.id;S.drag=null;NU.changed();NU.toList(id,p.a);}}>${p.children[0]}<span class="nn">${p.children[1]}</span>${p.n?html`<span class="n">${p.n}</span>`:null}</button>`;}
function Side(){
  var f=NU.openSugs().length;
  return html`<nav class="side" aria-label="Menu"><div class="br"><span class="lg">NEXT <b>Up</b></span><button type="button" class="ib" title="Find (⌘K)" aria-label="Find" onClick=${function(){S.search=true;S.q='';NU.changed();}}>${I('find')}</button></div>
    <${Nav} v="home">${I('list')}${'Next up'}</${Nav}><${Nav} v="meetings">${I('meet')}${'Meetings'}</${Nav}><${Nav} v="suggestions" n=${f||''}>${I('bulb')}${'Suggestions'}</${Nav}><${Nav} v="done">${I('done')}${'Done'}</${Nav}>
    <div class="sl"><button type="button" onClick=${function(){NU.go('lists');}} class=${S.view==='lists'?'on':''}>Lists</button><button type="button" class="ib sm" title="All lists and where they stand" aria-label="All lists and where they stand" onClick=${function(){NU.go('lists');}}>${I('grid',15)}</button></div>
    <div class="ll">${NU.lists().map(function(p){return html`<${Nav} v="p" a=${p.id} key=${p.id} drop=${true} n=${NU.count(p.id)}>${html`<${Emo} p=${p}/>`}${p.name}</${Nav}>`;})}</div>
    <div class="sf"><${Nav} v="settings">${I('gear')}${'Settings'}</${Nav}></div></nav>`;
}
function Bar(){
  var f=NU.openSugs().length,b=function(v,ic,l,n){return html`<button type="button" class=${S.view===v||(v==='lists'&&/^(p|meetings|done|settings)$/.test(S.view))?'on':''} aria-label=${l} onClick=${function(){NU.go(v);}}>${I(ic,22)}<span>${l}</span>${n?html`<i>${n}</i>`:null}</button>`;};
  return html`<nav class="bar" aria-label="Menu">${b('home','list','Next up')}${b('suggestions','bulb','Suggestions',f)}<button type="button" class="big" aria-label="Add a task" onClick=${function(){S.sheet=true;NU.changed();}}>${I('plus',26)}</button>${b('lists','grid','Lists')}<button type="button" aria-label="Find" onClick=${function(){S.search=true;S.q='';NU.changed();}}>${I('find',22)}<span>Find</span></button></nav>`;
}
function Sheet(){return html`<div class="ov low" onMouseDown=${function(e){if(e.target===e.currentTarget){S.sheet=false;NU.changed();}}}><div class="sht" role="dialog" aria-label="Add a task"><${AddBox} sheet=${true} o=${S.view==='p'?{project:S.arg}:{}} ph="Type it, or speak with your keyboard's microphone"/><div class="bt"><button type="button" class="gold" disabled=${!S.cap.trim()} onClick=${function(){addNow(S.view==='p'?{project:S.arg}:{});S.sheet=false;NU.changed();}}>Add</button><button type="button" class="tx" onClick=${function(){S.sheet=false;NU.changed();}}>Cancel</button></div></div></div>`;}
function Toast(){var t=S.toast;return html`<div class="tw1" role="status" aria-live="polite">${t?html`<div class="toast" key=${t.k}><span>${t.msg}</span>${t.label?html`<button type="button" onClick=${function(){var f=t.fn;NU.toast('');if(f)f();}}>${t.label}</button>`:null}</div>`:null}</div>`;}
function App(){
  var V={home:Home,lists:Lists,p:ListPage,suggestions:Suggestions,meetings:Meetings,done:Done,phone:Phone,settings:Settings}[S.view]||Home,ready=S.loaded.tasks||S.cached||S.demo;
  return html`<div class=${cx('app',S.sel&&'haspane',S.wide&&'widep',S.listening&&'hear')}><${Side}/>
    <main id="main">${S.saveErr?html`<p class="note" role="status">Not saved yet. The app keeps trying.</p>`:S.dbdown&&!S.loaded.tasks?html`<p class="note">The list cannot be reached right now${S.cached?'. This is how it looked last time.':'.'}</p>`:null}
      ${ready?html`<${Safe} key=${S.view+(S.arg||'')} alt=${html`<div class="col"><header class="top"><h1>Next up</h1></header><p class="empty">This page did not open. Your list is safe.</p><button type="button" class="line" onClick=${function(){location.reload();}}>Open it again</button></div>`}><${V}/></${Safe}>`:html`<div class="col"><header class="top"><h1><${Day0}/></h1></header><p class="empty">${S.slow?'Your list is slow to arrive.':'Opening your list'}</p></div>`}</main>
    ${S.sel||S.reader?html`<${Safe} key=${'pane'+(S.sel||'')} alt=${html`<aside class="pane"><div class="ph"><span></span><button type="button" class="ib" aria-label="Close" onClick=${NU.close}>${I('x')}</button></div><div class="pb"><p class="empty">This task did not open. The rest of your list is fine.</p></div></aside>`}><${Pane}/></${Safe}>`:null}<${Bar}/>${S.search?html`<${Find}/>`:null}${S.sheet?html`<${Sheet}/>`:null}${S.lp?html`<${ListAt}/>`:null}<${Toast}/></div>`;
}

/* ---------- keys ---------- */
/* Command Enter while the cursor is in a message: the user's last words are saved first, then it goes the way of the gold button.
   WhatsApp and LinkedIn open as a link, so that one is pressed once it holds the new words. */
NU.keySent=function(){};
function sendTyped(id,el){
  if(el.blur)el.blur();
  setTimeout(function(){
    var t=NU.T(id),m=t&&NU.move(t);if(!m||m.kind!=='message'||S.out[id]||S.busy[id]||NU.askedFor(id,m))return;NU.keySent(id);
    if(NU.inApp(m.msg)){NU.take(id);var er=S.err[id]||'',f=/address/.test(er)?'Address':/subject/.test(er)?'Subject':'';if(er){f=f&&document.querySelector('.pane .msg1 [aria-label="'+f+'"]')||el;if(f.focus)f.focus();}}   /* what is missing is where the user types next */
    else setTimeout(function(){var a=S.sel===id&&document.querySelector('.pane .msg1 .act a.gold');if(a)a.click();},60);
  },0);
}
function visible(){return Array.prototype.map.call(document.querySelectorAll('#main .row[data-id]'),function(e){return e.dataset.id;});}
document.addEventListener('keydown',function(e){
  var el=document.activeElement,inp=el&&(/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||el.isContentEditable),mod=e.metaKey||e.ctrlKey;
  if(mod&&(e.key==='k'||e.key==='K')){e.preventDefault();S.lp=null;S.search=!S.search;S.q='';NU.changed();return;}
  if(mod&&e.key==='Enter'){var g=e.target;if(e.repeat){e.preventDefault();return;}
    if(g&&g.closest&&g.closest('.msg1')&&/^(INPUT|TEXTAREA)$/.test(g.tagName)){e.preventDefault();if(S.sel&&!e.isComposing)sendTyped(S.sel,g);return;}
    var bx=g&&g.closest&&g.closest('.tell,.fr,.add');   /* from the box to Claude, or from its microphone, that box goes */
    if(bx&&g.tagName!=='TEXTAREA'){e.preventDefault();var sb=bx.querySelector('.send');if(sb)sb.click();return;}
    if(g&&(/^(INPUT|TEXTAREA|SELECT)$/.test(g.tagName)||(g.closest&&g.closest('.pane')&&!g.closest('.card'))))return;}   /* a title or a step the user finishes this way sends nothing */
  if(mod&&e.key==='Enter'&&!inp){var c=S.sel||S.cur,t=c&&NU.T(c),m=t&&!S.busy[c]&&!S.reader&&NU.move(t);if(m){e.preventDefault();if(m.kind==='done')tick(c,document.querySelector('.row[data-id="'+c+'"] .tick'));else if(S.sel!==c&&(m.kind!=='invite'||clash(m)))NU.open(c);else if(m.kind==='ask'||m.kind==='link'||(m.kind==='message'&&!NU.inApp(m.msg)))NU.open(c);else NU.take(c);}return;}
  if(e.key==='Escape'){if(S.lp)shutLists(true);else if(S.pop){S.pop=null;NU.changed();}else if(S.search||S.sheet){S.search=S.sheet=false;NU.changed();}else if(S.reader){S.reader=null;NU.changed();}else if(S.sel)NU.close();else if(inp)el.blur();return;}
  if(inp||mod||e.altKey||S.search||S.sheet)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){var a=visible(),i=a.indexOf(S.sel||S.cur);if(!a.length)return;e.preventDefault();i=e.key==='ArrowDown'?Math.min(a.length-1,i+1):Math.max(0,i<0?0:i-1);S.cur=a[i];if(S.sel)NU.open(a[i]);else NU.changed();var r=document.querySelector('.row[data-id="'+a[i]+'"]');if(r)r.scrollIntoView({block:'nearest'});if(el&&el.blur)el.blur();return;}
  if(el&&el.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return;
  if(e.key==='Enter'&&S.cur&&!S.sel){e.preventDefault();NU.open(S.cur);return;}
  if(e.key===' '&&S.cur){e.preventDefault();var o=NU.T(S.cur);if(o&&o.state==='open')tick(S.cur,document.querySelector('.row[data-id="'+S.cur+'"] .tick'));return;}
  if(e.key.length===1&&/\S/.test(e.key)){var b=document.getElementById('cap');if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length);}else if(!narrow()){NU.go('home');setTimeout(function(){var q=document.getElementById('cap');if(q){q.focus();setCap(S.cap+e.key);}},30);e.preventDefault();}}
});

/* ---------- start ---------- */
var root=null;
NU.render=function(){P.render(html`<${App}/>`,root);badge();};
var bd='';
function badge(){if(!desk||!desk.app)return;var n=NU.sections().today.length,s=n?String(n):'';if(s===bd)return;bd=s;try{desk.app.dock.setBadge(s).catch(function(){});}catch(e){}}
function dockIcon(){
  try{var c=document.createElement('canvas');c.width=c.height=512;var g=c.getContext('2d');g.fillStyle='#161618';g.beginPath();g.roundRect(26,26,460,460,104);g.fill();g.strokeStyle='#FFCF33';g.lineWidth=46;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(150,268);g.lineTo(228,344);g.lineTo(366,182);g.stroke();return c.toDataURL('image/png');}catch(e){return '';}
}
function deskUp(d){
  desk=d;if(!d)return;
  if(d.install)Promise.resolve(d.install.state()).then(function(s){S.inst=s;NU.changed();},function(){});
  if(!d.app)return;var ic=dockIcon();if(ic)try{d.app.dock.setIcon(ic).catch(function(){});}catch(e){}badge();
  document.addEventListener('click',function f(){document.removeEventListener('click',f,true);
    try{d.globalShortcut.register('Alt+Shift+N',function(){Promise.resolve(d.window.show()).then(function(){NU.go('home');setTimeout(function(){var b=document.getElementById('cap');if(b)b.focus();},60);},function(){});}).catch(function(){});}catch(e){}
  },true);
}
/* What Claude would pick for today. The card goes when its day is over or when the user answered it on another device, and the new one takes its place. */
function dayUp(){
  var d=NU.get('meta','day'),td=NU.today(),c=S.day,ok=d&&d.date===td&&d.state==='ready'&&Array.isArray(d.picks)&&d.picks.length;
  if(c&&c.state==='ready'&&(c.on!==td||(c.meta&&(!ok||c.at!==d.at)))){S.day=c=null;NU.changed();}
  if(!c&&ok){S.dayOpen=false;S.day={state:'ready',meta:true,on:td,at:d.at,picks:d.picks.slice(0,5).map(function(x){return {id:x.id,why:NU.short(NU.clean(x.why),80),on:true};})};NU.changed();}
}
NU.onMeta=function(){
  var a=NU.get('meta','app');if(a&&a.prep===false)S.prep=false;else if(a&&a.prep===true)S.prep=true;
  if(a&&a.count===false)S.count=false;else if(a&&a.count===true)S.count=true;
  dayUp();
  NU.maybeIngest();
};
NU.onCaptures=function(){NU.maybeIngest();};
/* Whatever arrives last, the list or the connectors: then look for phone notes and for answers the user waits on. */
NU.onLoaded=function(){NU.maybeIngest();clearTimeout(NU.onLoaded.t);NU.onLoaded.t=setTimeout(function(){NU.checkWaiting();NU.catchUp();},2500);};
function start(){
  root=document.getElementById('app');root.textContent='';
  if(window.__NU_CTX)NU.setCtx(window.__NU_CTX);
  NU.snapLoad();route();NU.render();
  window.addEventListener('hashchange',route);window.addEventListener('resize',NU.changed);
  setTimeout(function(){if(!S.loaded.tasks){S.slow=true;NU.changed();}},9000);
  var c=window.claude,get=function(n){try{return Promise.resolve(c.use(n)).catch(function(){return null;});}catch(e){return Promise.resolve(null);}};
  if(!(c&&typeof c.use==='function')){NU.setSample(null);NU.setMcp(null);NU.setPerm(null);NU.connect(null);NU.dbIn();return;}
  get('db').then(function(d){NU.connect(d);NU.dbIn();if(S.sel)NU.watchThread(S.sel);});
  get('sample').then(function(s){NU.setSample(s);NU.onLoaded();});
  get('mcp').then(function(m){NU.setMcp(m);NU.onLoaded();});
  get('permissions').then(NU.setPerm).then(NU.onLoaded);
  get('dictation').then(dictUp);get('assets').then(function(a){assets=a;NU.changed();});get('downloads').then(function(d){dl=d;NU.changed();});get('desktop').then(deskUp);
  document.addEventListener('visibilitychange',function(){if(document.hidden)return;dayUp();NU.changed();NU.maybeIngest();NU.checkWaiting();NU.catchUp();});
  window.addEventListener('online',function(){setTimeout(NU.catchUp,3000);});
  setInterval(function(){if(!document.hidden){dayUp();NU.changed();}},60000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
