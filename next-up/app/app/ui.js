/* NEXT Up, version 14. The screen. One list, one task beside it, one gold button per task when there is something to press. */
(function(){
'use strict';
var NU=window.NU,S=NU.S,P=window.htmPreact,html=P.html,useState=P.useState,useRef=P.useRef,useEffect=P.useEffect,useLayoutEffect=P.useLayoutEffect;
var dict=null,assets=null,dl=null,desk=null;
S.fold={};try{S.fold=JSON.parse(NU.ls('nu14.fold')||'{}');}catch(e){}
S.cap=NU.ls('nu14.cap')||'';S.sound=NU.ls('nextup.sound')!=='0';
S.fin={};S.pop=null;S.sheet=false;S.tab='new';S.reader=null;S.kb=null;S.drag=null;S.listening=false;S.cur=null;

/* ---------- icons ---------- */
var IC={plus:'M12 5v14M5 12h14',mic:'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11.5a6 6 0 0 0 12 0M12 17.5V21',find:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',check:'M5 12.5l4.5 4.5L19 7.5',x:'M6 6l12 12M18 6L6 18',star:'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.700l5.600-.7z',cal:'M5 6.500h14v13H5zM5 10.500h14M8.500 4v4M15.500 4v4',list:'M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01',bulb:'M9.500 18h5M10.500 21h3M12 3a6 6 0 0 0-3.600 10.800c.7.600 1.100 1.300 1.100 2.200h5c0-.9.400-1.600 1.100-2.200A6 6 0 0 0 12 3z',done:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.500 12.300l2.500 2.500 4.600-5',gear:'M12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM19 12c0-.5 0-.9-.1-1.300l2-1.500-2-3.400-2.300 1a7 7 0 0 0-2.300-1.300L14 3h-4l-.3 2.500a7 7 0 0 0-2.300 1.300l-2.300-1-2 3.400 2 1.500a7 7 0 0 0 0 2.600l-2 1.500 2 3.400 2.300-1a7 7 0 0 0 2.300 1.300L10 21h4l.3-2.500a7 7 0 0 0 2.300-1.300l2.300 1 2-3.400-2-1.500c.1-.4.1-.800.1-1.300z',up:'M12 19V5.500M6 11l6-6 6 6',down:'M7 10l5 5 5-5',dots:'M5.500 12h.01M12 12h.01M18.500 12h.01',clip:'M19 11.500l-7.200 7.200a4.600 4.600 0 0 1-6.500-6.500l7.500-7.500a3 3 0 0 1 4.300 4.300l-7.500 7.500a1.500 1.500 0 0 1-2.200-2.200l6.700-6.600',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.500V12l3 2',back:'M15 5.500L8.500 12l6.500 6.500',meet:'M4 7h11v10H4zM15 10.500l5-3v9l-5-3',grid:'M5 5h5.500v5.500H5zM13.500 5H19v5.500h-5.500zM5 13.500h5.500V19H5zM13.500 13.500H19V19h-5.500z',file:'M7 3.500h7l4 4V20.500H7zM14 3.500v4h4',stop:'M8 8h8v8H8z',news:'M7 9.5a2.5 2.5 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM7 9.5v5M7 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM13 7h7M13 17h7',bin:'M5 7.500h14M9.500 7.500V5h5v2.500M7 7.500l.9 12h8.200l.9-12M10.500 11v5M13.500 11v5'};
function I(n,s){return html`<svg width=${s||18} height=${s||18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${n==='dots'?3:1.8} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${IC[n]}/></svg>`;}

/* ---------- moving around ---------- */
var ALIAS={latest:'home',today:'home',all:'home',high:'home',ready:'home',ideas:'home',waiting:'home',steer:'home',overview:'lists',projects:'lists',from:'suggestions',claude:'suggestions',notifications:'suggestions',said:'home',setup:'phone'};
function setHash(h){try{if(('#'+h)!==location.hash)history.replaceState(null,'','#'+h);}catch(e){try{location.hash=h;}catch(x){}}}
NU.go=function(v,arg){S.view=v;S.arg=arg||null;S.pop=null;S.search=false;S.sheet=false;S.reader=null;S.cur=null;if(narrow())S.sel=null;setHash(v==='p'?'p-'+arg:v==='home'?'':v);NU.watchThread(S.sel);NU.changed();var m=document.getElementById('main');if(m)m.scrollTop=0;};
NU.open=function(id,o){var t0=NU.T(id);if(t0&&t0.claudeAt&&String(t0.seenAt||'')<String(t0.claudeAt))NU.upd('tasks',id,{seenAt:NU.iso()});S.sel=id;S.cur=id;S.pop=null;S.search=false;S.sheet=false;S.reader=null;S.toastOpen=false;setHash('t-'+id);NU.watchThread(id);NU.changed();if(o&&o.doc)S.wide=true;};
NU.close=function(){S.sel=null;S.run=null;S.pop=null;S.wide=false;S.reader=null;NU.watchThread(null);setHash(S.view==='p'?'p-'+S.arg:S.view==='home'?'':S.view);NU.changed();};
function route(){
  var h='';try{h=decodeURIComponent((location.hash||'').replace(/^#/,''));}catch(e){}
  if(h.indexOf('t-')===0){S.view=S.view||'home';S.sel=h.slice(2);NU.watchThread(S.sel);}
  else if(h.indexOf('p-')===0){S.view='p';S.arg=h.slice(2);}
  else if(h.indexOf('m-')===0){S.view='suggestions';S.tab='meetings';S.mopen=h.slice(2);}
  else if(h==='meetings'){S.view='suggestions';S.tab='meetings';}
  else S.view=ALIAS[h]||(/^(home|suggestions|lists|done|phone|settings)$/.test(h)?h:'home');
  NU.changed();
}
function narrow(){return window.innerWidth<=760;}

/* ---------- the walk: one ready task after the other ---------- */
NU.walk=function(){var a=NU.ready().map(function(t){return t.id;});if(!a.length)return;S.run={ids:a,i:0,n:a.length};NU.open(a[0]);};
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
  componentDidCatch(e){console.error('NEXT Up',e);this.setState({e:true});}
  componentDidUpdate(q){if(this.state.e&&q.v!==this.props.v)this.setState({e:false});}
  render(p,s){return s.e?(p.alt||null):p.children;}
}

/* ---------- small parts ---------- */
function cx(){return Array.prototype.filter.call(arguments,Boolean).join(' ');}
function listName(id){var p=NU.P(id);return p?p.name:'';}
function Emo(p){return html`<span class="emo" aria-hidden="true">${p.p&&p.p.icon?p.p.icon:html`<i class="dot"></i>`}</span>`;}
function DateTag(p){var t=p.t,d=NU.dateOf(t);if(!d)return null;var late=d<NU.today();return html`<span class=${cx('dt',late&&'late')}>${NU.fmtD(d)}</span>`;}
/* Text that grows with what is in it and saves by itself. */
function Grow(p){
  var ref=useRef(null),st=useState(p.value||''),v=st[0],setV=st[1],foc=useRef(false),tm=useRef(null),last=useRef(p.value||'');
  useEffect(function(){if(!foc.current&&(p.value||'')!==v){setV(p.value||'');last.current=p.value||'';}},[p.value]);
  useLayoutEffect(function(){var e=ref.current;if(!e)return;e.style.height='auto';e.style.height=Math.min(e.scrollHeight+(e.offsetHeight-e.clientHeight),p.max||9999)+'px';});
  function save(x){clearTimeout(tm.current);if(x!==last.current){last.current=x;p.onSave(x);}}
  return html`<textarea ref=${ref} rows=${p.rows||1} class=${p.class} placeholder=${p.placeholder} aria-label=${p.label||p.placeholder} value=${v} spellcheck=${p.spell!==false}
    onFocus=${function(){foc.current=true;}} onBlur=${function(e){foc.current=false;save(e.target.value);}}
    onInput=${function(e){var x=e.target.value;setV(x);if(!p.lazy){clearTimeout(tm.current);tm.current=setTimeout(function(){save(x);},900);}}}
    onKeyDown=${function(e){if(p.single&&e.key==='Enter'){e.preventDefault();e.target.blur();if(p.onEnter)p.onEnter();}if(e.key==='Escape'){e.stopPropagation();if(p.lazy){setV(p.value||'');}e.target.blur();}}}/>`;
}
/* Simple markdown, drawn as elements. Nothing Claude or a mail wrote is ever treated as code for the page. */
function inline(s){
  var out=[],re=/\*\*([^*]+)\*\*|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|(https:\/\/[^\s<>)\]]+)/g,i=0,m;s=String(s);
  while((m=re.exec(s))){if(m.index>i)out.push(s.slice(i,m.index));if(m[1])out.push(html`<b>${m[1]}</b>`);else{var u=m[3]||m[4].replace(/[.,;:]+$/,''),tail=m[3]?'':m[4].slice(u.length),t=m[2]||u.replace(/^https:\/\/(www\.)?/,'').replace(/\/$/,'');out.push(html`<a href=${u} target="_blank" rel="noopener">${NU.short(t,60)}</a>`,tail);}i=re.lastIndex;}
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
var dGet=null,dSet=null,dBase='';
function dictUp(d){
  dict=d;if(!d)return;
  try{
    d.onPartial(function(e){if(dSet)dSet((dBase?dBase+' ':'')+(e&&e.text||''));});
    d.onFinal(function(e){dBase=((dBase?dBase+' ':'')+(e&&e.text||'')).trim();if(dSet)dSet(dBase);});
    d.onState(function(e){S.listening=!!(e&&e.state==='listening');if(!S.listening&&!(e&&e.state==='starting'))S.micFor=null;NU.changed();});
  }catch(e){dict=null;}
  NU.changed();
}
function mic(key,get,set){
  if(!dict)return;
  if(S.listening){try{dict.stop();}catch(e){}return;}
  dGet=get;dSet=set;dBase=String(get()||'').trim();S.micFor=key;NU.changed();
  var p;try{p=dict.start();}catch(e){p=Promise.reject(e);}
  Promise.resolve(p).catch(function(e){S.micFor=null;if(e&&e.code==='not_granted')dict=null;NU.toast('The microphone is not available here. Type instead.');});
}
function Mic(p){if(!dict)return null;var on=S.listening&&S.micFor===p.k;return html`<button type="button" class=${cx('ib mic',on&&'on')} title=${on?'Stop':'Speak'} aria-label=${on?'Stop listening':'Speak'} aria-pressed=${on?'true':'false'} onClick=${function(){mic(p.k,p.get,p.set);}}>${on?I('stop'):I('mic')}</button>`;}

/* ---------- the add box ---------- */
function setCap(v){S.cap=v;NU.ls('nu14.cap',v||null);NU.changed();}
function addNow(o){
  var v=S.cap.trim();if(!v)return;var spoken=!!S.capSpoken;S.capSpoken=false;
  if(S.listening&&dict){try{dict.stop();}catch(e){}}
  setCap('');dBase='';NU.capture(v,Object.assign({via:spoken?'voice':'typed'},o||{}));
}
function AddBox(p){
  var ref=useRef(null),o=p.o||{};
  useLayoutEffect(function(){var e=ref.current;if(!e)return;e.style.height='auto';e.style.height=Math.min(e.scrollHeight,p.sheet?320:168)+'px';});
  useEffect(function(){if(p.sheet&&ref.current)ref.current.focus();},[]);
  var set=function(v){S.capSpoken=true;setCap(v);};
  return html`<div class=${cx('add',S.cap&&'has',p.sheet&&'sheeta')}><span class="ai" aria-hidden="true">${I('plus')}</span>
    <textarea id=${p.sheet?'cap2':'cap'} ref=${ref} rows=${p.sheet?3:1} value=${S.cap} placeholder=${p.ph||'Add a task, or tell Claude what you need'} aria-label="Add a task" enterkeyhint=${p.sheet?'enter':'done'}
      onInput=${function(e){setCap(e.target.value);}}
      onKeyDown=${function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!p.sheet){e.preventDefault();addNow(o);}else if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();addNow(o);if(p.sheet){S.sheet=false;NU.changed();}}else if(e.key==='Escape'){e.stopPropagation();e.target.blur();if(p.sheet){S.sheet=false;NU.changed();}}}}/>
    <${Mic} k="cap" get=${function(){return S.cap;}} set=${set}/>
    ${S.cap.trim()?html`<button type="button" class="send" aria-label="Add" onClick=${function(){addNow(o);if(p.sheet){S.sheet=false;NU.changed();}}}>${I('up')}</button>`:null}</div>`;
}

/* ---------- a row ---------- */
function Tick(p){var t=p.t,done=t.state!=='open'||S.fin[t.id];return html`<button type="button" class=${cx('tick',done&&'on',p.big&&'big')} aria-label=${done?'Open again':'Mark done: '+t.title} onClick=${function(e){e.stopPropagation();if(t.state!=='open')NU.upT(t.id,{state:'open',doneAt:null});else tick(t.id,e.currentTarget);}}>${I('check',p.big?16:13)}</button>`;}
function Dots(){return html`<span class="wk" aria-hidden="true"><i></i><i></i><i></i></span>`;}
/* The one line under a title, and the one button. Nothing to press means nothing to read. */
function MoveLine(p){
  var t=p.t,id=t.id,b=S.busy[id],m=NU.move(t),aw=NU.away(t),out=S.out[id],stop=function(e){e.stopPropagation();};
  if(b)return html`<div class="mv soft"><span class="sy">${b.what}</span><${Dots}/></div>`;
  if(S.live[id]==='sorting')return null;
  if(out)return html`<div class="mv soft"><span class="sy">${out.live?'On its way':'Sending in a moment'}</span>${out.live?html`<${Dots}/>`:html`<button type="button" class="pill plain" onClick=${function(e){stop(e);NU.unsend(id);}}>Undo</button>`}</div>`;
  if(m&&!NU.waiting(t)){
    /* What went wrong, and the way to try once more. */
    if(S.err[id]){var gp=m.kind==='message'&&NU.sendGap(m.msg);return html`<div class="mv"><span class="sy er">${S.err[id]}</span><button type="button" class=${cx('pill',gp&&'plain')} onClick=${function(e){stop(e);if(gp)NU.open(id);else NU.take(id);}}>${gp?'Open':m.kind==='message'?'Send':'Try again'}</button></div>`;}
    if(m.kind==='ask')return html`<div class="mv asks"><span class="sy">${m.ask.q}</span><span class="opts">${m.ask.opts.map(function(o){return html`<button type="button" class="pill" onClick=${function(e){stop(e);NU.take(id,o);}}>${o}</button>`;})}${m.ask.opts.length?null:html`<button type="button" class="pill plain">Answer</button>`}</span></div>`;
    if(S.asked[id])return html`<div class="mv"><span class="sy">Did it go?</span><button type="button" class="pill" onClick=${function(e){stop(e);NU.wentOut(id);}}>Yes, sent</button><button type="button" class="pill plain" onClick=${function(e){stop(e);delete S.asked[id];NU.changed();}}>Not yet</button></div>`;
    var fit=NU.fitsRow(m),lab=NU.label(m);
    if(m.kind==='message'){
      var x=m.msg,ext=!NU.inApp(x);
      if(!fit)return html`<div class="mv"><span class="sy">${m.say}</span><button type="button" class="pill plain">Read and ${ext?'open':'send'}</button></div>`;
      return html`<div class="mv msg"><span class="sy"><b>${NU.CH[x.ch]} to ${NU.toLine(x)||'choose who'}:</b> ${x.body}</span>${ext?html`<a class="pill" href=${NU.outUrl(x)} target="_blank" rel="noopener" onClick=${function(e){stop(e);if(x.ch==='linkedin')copy(x.body,'Copied. Paste it in LinkedIn.');NU.opened(id);}}>${lab}</a>`:html`<button type="button" class="pill" onClick=${function(e){stop(e);NU.take(id);}}>${lab}</button>`}</div>`;
    }
    if(m.kind==='link')return html`<div class="mv"><span class="sy">${m.say}</span><a class="pill plain" href=${m.link.u} target="_blank" rel="noopener" onClick=${stop}>${lab}</a></div>`;
    if(m.kind==='done')return html`<div class="mv"><span class="sy">${m.say}</span><button type="button" class="pill" onClick=${function(e){stop(e);tick(id,e.currentTarget);}}>${lab}</button></div>`;
    return html`<div class="mv"><span class="sy">${m.say}</span><button type="button" class=${cx('pill',m.kind==='read'&&'plain')} onClick=${function(e){stop(e);NU.take(id);}}>${lab}</button></div>`;
  }
  if(aw)return html`<div class="mv soft"><span class="sy">${aw.status==='working'?'Claude is working on it, on your Mac':'Handed to Claude on your Mac at '+NU.fmtT(aw.since)}</span></div>`;
  if(NU.waiting(t))return html`<div class="mv soft"><span class="sy">Waiting on ${t.waitingOn}${NU.isDate(t.followUp)?', back '+NU.fmtD(t.followUp):''}</span></div>`;
  return null;
}
var sw=null;
function Row(p){
  var t=p.t,id=t.id,sel=S.sel===id||(!S.sel&&S.cur===id),st=NU.stepLine(t),pj=NU.P(t.project),d=S.drag,soon=NU.soon(NU.move(t));
  function ts(e){if(e.touches.length!==1)return;sw={id:id,x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,on:false};}
  function tm(e){if(!sw||sw.id!==id)return;var dx=e.touches[0].clientX-sw.x,dy=e.touches[0].clientY-sw.y;if(!sw.on&&Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.6)sw.on=true;if(sw.on){sw.dx=dx;var el=e.currentTarget.querySelector('.rin');el.style.transform='translateX('+Math.max(-120,Math.min(120,dx))+'px)';e.currentTarget.dataset.sw=dx>70?'done':dx<-70?'today':'';}}
  function te(e){var r=e.currentTarget,el=r.querySelector('.rin');if(!sw||sw.id!==id)return;var dx=sw.dx,on=sw.on;sw=null;el.style.transform='';r.dataset.sw='';if(!on)return;S.swiped=Date.now();if(dx>70)tick(id,r.querySelector('.tick'));else if(dx<-70){NU.star(id);NU.toast(t.today?'Off today.':'On today.');}}
  return html`<div class=${cx('row',sel&&'sel',S.fin[id]&&'fin',d&&d.id===id&&'drag',d&&d.over===id&&(d.after?'aft':'bef'))} role="listitem" data-id=${id} draggable=${!narrow()}
      onDragStart=${function(e){S.drag={id:id};try{e.dataTransfer.setData('text/plain',t.title);e.dataTransfer.effectAllowed='move';}catch(x){}setTimeout(NU.changed,0);}} onDragEnd=${function(){S.drag=null;NU.changed();}}
      onDragOver=${function(e){if(!S.drag||S.drag.id===id||!p.sec)return;e.preventDefault();var r=e.currentTarget.getBoundingClientRect(),a=e.clientY>r.top+r.height/2;if(S.drag.over!==id||S.drag.after!==a){S.drag.over=id;S.drag.after=a;NU.changed();}}}
      onDrop=${function(e){e.preventDefault();e.stopPropagation();dropOn(p.sec,id);}}
      onTouchStart=${ts} onTouchMove=${tm} onTouchEnd=${te} onTouchCancel=${te}
      onClick=${function(){if(Date.now()-(S.swiped||0)<350)return;NU.open(id);}}>
    <div class="rin"><${Tick} t=${t}/>
      <div class="rb"><div class="r1"><button type="button" class="tt">${t.title||'Untitled'}</button>
        <span class="meta">${S.live[id]==='sorting'?html`<span class="ls">Sorting</span>`:null}${st?html`<span class="sp">${st}</span>`:null}${soon?html`<span class="dt late">${NU.fmtT(soon)}</span>`:html`<${DateTag} t=${t}/>`}${pj&&!p.inList?html`<span class="ls"><${Emo} p=${pj}/>${pj.name}</span>`:null}</span>
        <span class="ha"><button type="button" class=${cx('ib sm',t.today&&'st')} title=${t.today?'Take off today':'Do it today'} aria-label=${t.today?'Take off today':'Do it today'} onClick=${function(e){e.stopPropagation();NU.star(id);}}>${I('star',16)}</button></span></div>
        <${MoveLine} t=${t}/></div></div></div>`;
}
function dropOn(sec,over){
  var d=S.drag;S.drag=null;NU.changed();if(!d||!sec)return;var t=NU.T(d.id);if(!t)return;var s=NU.sections(sec.list?sec.list():null)[sec.k]||[],after=d.after;
  var a=s.filter(function(x){return x.id!==d.id;}),i=over?a.findIndex(function(x){return x.id===over;})+(after?1:0):0,prev=a[i-1],nx=a[i],p={};
  if(sec.k==='today'){
    var g=function(x){return +x.todayRank||NU.rk(x);};p.todayRank=prev&&nx?(g(prev)+g(nx))/2:prev?g(prev)+1000:nx?g(nx)-1000:Date.now();
    if(!t.today){p.today=true;p.todayAt=NU.today();}
  }else if(sec.k==='todo'){
    p.rank=prev&&nx?(NU.rk(prev)+NU.rk(nx))/2:prev?NU.rk(prev)-1000:nx?NU.rk(nx)+1000:Date.now();
    if(t.today){p.today=false;p.todayAt=null;}if(NU.dateOf(t)&&NU.dateOf(t)!==''){if(NU.dateOf(t)>NU.today()||t.due){p.due=null;p.when=null;p.snoozeUntil=null;}}if(NU.waiting(t)){p.waitingOn='';p.followUp=null;}
  }else return;
  NU.upT(d.id,p);
}
function Section(p){
  if(!p.items.length&&!p.keep)return null;
  var key=p.k,f=S.fold[key]!=null?S.fold[key]:!!p.shut,ok=function(){return S.drag&&p.sec&&(key==='today'||key==='todo');};
  return html`<section class="sec" onDragOver=${function(e){if(ok())e.preventDefault();}} onDrop=${function(e){if(!ok())return;e.preventDefault();dropOn(p.sec,S.drag.over);}}>
    <h2><button type="button" class="sh" aria-expanded=${f?'false':'true'} onClick=${function(){S.fold[key]=!f;NU.ls('nu14.fold',JSON.stringify(S.fold));NU.changed();}}>${p.title}<span class="n">${p.items.length||''}</span><span class=${cx('ch',f&&'shut')}>${I('down',15)}</span></button>${p.side||null}</h2>
    ${f?null:html`<div role="list">${p.items.map(function(t){return html`<${Safe} key=${t.id} v=${t.updatedAt} alt=${html`<div class="row" data-id=${t.id}><div class="rin"><${Tick} t=${t}/><div class="rb"><div class="r1"><button type="button" class="tt" onClick=${function(){NU.open(t.id);}}>${t.title}</button></div></div></div></div>`}><${Row} t=${t} sec=${p.sec} inList=${p.inList}/></${Safe}>`;})}</div>${p.items.length?null:p.empty||null}`}</section>`;
}
function Work(){return S.capWork.length?html`<div class="sec">${S.capWork.map(function(c){return html`<div class="row ghost" key=${c.id}><div class="rin"><span class="tick"></span><div class="rb"><div class="r1"><span class="tt">${NU.short(c.text,160)}</span></div><div class="mv soft"><span class="sy">Claude is sorting this</span><${Dots}/></div></div></div></div>`;})}</div>`:null;}

/* ---------- home ---------- */
function DayPanel(){
  var d=S.day;if(!d)return null;
  if(d.state==='busy')return html`<div class="day"><p class="soft">Claude is reading your list and your calendar<${Dots}/></p></div>`;
  var on=d.picks.filter(function(x){return x.on;});
  return html`<div class="day"><p><b>For today Claude would pick</b></p>${d.picks.map(function(x){var t=NU.T(x.id);if(!t||!NU.isOpen(t))return null;return html`<label key=${x.id}><input type="checkbox" checked=${x.on} onChange=${function(){x.on=!x.on;NU.changed();}}/><span><span class="dt1">${t.title}</span><span class="dt2">${x.why}</span></span></label>`;})}
    <div class="bt"><button type="button" class="gold" disabled=${!on.length} onClick=${function(){on.forEach(function(x){NU.star(x.id,true);});S.day=null;if(d.meta)NU.setMeta('day',{state:'yes'});NU.toast(on.length+' '+NU.pl(on.length,'task')+' on today.');}}>Put ${on.length} on today</button><button type="button" class="tx" onClick=${function(){S.day=null;if(d.meta)NU.setMeta('day',{state:'no'});NU.changed();}}>No, thanks</button></div></div>`;
}
/* First time on a device: one card from Claude for everything, and only when the user asks for it. */
S.okHide=NU.ls('nu14.okhide')==='1';
function OkPanel(){
  var b=useState(false);if(!NU.needOk()||S.okHide||S.run)return null;
  return html`<div class="day ok1"><p><b>Switch Claude on for this device</b></p>
    <p class="soft">It then reads your mail, calendar, Teams and HubSpot, picks up your phone notes and sends what you tap Send on. You are asked once.</p>
    <div class="bt"><button type="button" class="gold" disabled=${b[0]} onClick=${function(){b[1](true);NU.allow().then(function(){b[1](false);if(!NU.needOk())NU.toast(NU.okFor('sample')==='granted'?'Claude is on.':'Claude stays off here. Settings has the switch.');});}}>Switch on</button><button type="button" class="tx" onClick=${function(){S.okHide=true;NU.ls('nu14.okhide','1');NU.toast('You find it in Settings.');}}>Not now</button></div></div>`;
}
function Home(){
  var s=NU.sections(),r=NU.ready().length,n=s.today.length+s.todo.length+s.coming.length,un=NU.hasClaude()&&S.loaded.tasks?NU.unlooked().length:0;
  /* First what has a clock on it and what came back to the user, then the newest. */
  var up=s.todo.filter(function(t){var m=NU.move(t);return NU.soon(m);}).concat(s.todo.filter(function(t){var m=NU.move(t);return !NU.soon(m)&&(t.waitingOn||(m||{}).kind==='back');})),rest=s.todo.filter(function(t){return up.indexOf(t)<0;}),todo=up.concat(rest);
  return html`<div class="col">
    <header class="top"><h1>Next up</h1><span class="date">${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</span></header>
    ${narrow()?null:html`<${AddBox}/>`}
    <${OkPanel}/>
    ${(r>1||un)&&!S.run?html`<div class="walk">${r?html`<span><b>${r}</b> ${r===1?'has':'have'} a next step ready.</span><button type="button" class="tx g" onClick=${NU.walk}>${r===1?'Open it':'Go through them'}</button>`:null}${un?r?html`<button type="button" class="tx" onClick=${NU.sweep}>Let Claude look at the other ${un}</button>`:html`<span><b>${un}</b> ${un===1?'task has':'tasks have'} no next step yet.</span><button type="button" class="tx g" onClick=${NU.sweep}>Let Claude look</button>`:null}</div>`:null}
    <${DayPanel}/><${Work}/>
    <${Section} k="today" title="Today" keep=${true} items=${s.today} sec=${{k:'today'}} side=${NU.hasClaude()&&!S.day&&n>2?html`<button type="button" class="tx" onClick=${NU.planDay}>Suggest my day</button>`:null}
      empty=${html`<p class="empty">Nothing picked for today. Drag a task here${narrow()?', or swipe it left':', or press its star'}.</p>`}/>
    <${Section} k="todo" title="To do" keep=${true} items=${todo} sec=${{k:'todo'}} empty=${html`<p class="empty">Nothing waits. Add something above, or say it on your phone.</p>`}/>
    <${Section} k="coming" title="Coming up" items=${s.coming}/>
    <${Section} k="waiting" title="Waiting on others" items=${s.waiting} shut=${true}/>
  </div>`;
}

/* ---------- lists ---------- */
function NextStep(p){
  var x=NU.nextOf(p.p);if(!x)return null;
  return html`<div class="ns"><span><b>Next:</b> ${x}</span><button type="button" class="pill" onClick=${function(){NU.prepNew(NU.newTask({title:x.replace(/\.$/,''),project:p.p.id,source:{kind:'suggestion',list:p.p.id}}));NU.upd('projects',p.p.id,{nextNo:x});NU.toast('Added to '+p.p.name+'.');}}>Add</button><button type="button" class="ib sm" aria-label="No" title="No" onClick=${function(){NU.upd('projects',p.p.id,{nextNo:x});}}>${I('x',15)}</button></div>`;
}
function Line(p){var st=useState(false),t=p.p.line;if(!t)return null;return html`<p class=${cx('ln',p.big&&'big',!st[0]&&'cl')} title=${st[0]?'':'Show all of it'} onClick=${function(){st[1](!st[0]);}}>${t}${st[0]&&p.p.lineAt?html`<span class="src">Read ${NU.fmtDay(p.p.lineAt)}</span>`:null}</p>`;}
function Lists(){
  var a=NU.lists();
  return html`<div class="col"><header class="top"><h1>Lists</h1><span class="date">${a.length}</span></header>
    ${a.map(function(p){var n=NU.count(p.id);return html`<article class="lc" key=${p.id}><button type="button" class="lh" onClick=${function(){NU.go('p',p.id);}}><${Emo} p=${p}/><b>${p.name}</b><span class="n">${n?n+' open':'nothing open'}</span></button><${Line} p=${p}/><${NextStep} p=${p}/></article>`;})}
    <${NewList}/>${narrow()?html`<div class="ends"><${Nav} v="done">${I('done')}${'Done'}</${Nav}><${News}/><${Nav} v="settings">${I('gear')}${'Settings'}</${Nav}></div>`:null}</div>`;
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
  return html`<form class="df" onSubmit=${function(e){e.preventDefault();var t=v.t.trim(),a=v.a||null,b=v.b||a;if(!t)return;p.put({id:d.id||'d'+NU.uid(),title:t,from:a,to:b&&a&&b<a?a:b,state:v.s,when:v.s==='fixed'?'':d.when||'',t:NU.iso(),via:'app'});}}>
    <input name="t" placeholder="Where or what" aria-label="Where or what" value=${v.t} onInput=${set('t')}/><label>From<input type="date" name="a" value=${v.a} onInput=${set('a')}/></label><label>To<input type="date" name="b" value=${v.b} onInput=${set('b')}/></label><label>How sure<select name="s" value=${v.s} onChange=${set('s')}><option value="fixed">Fixed</option><option value="open">Dates open</option><option value="maybe">Not decided</option></select></label>
    <div class="bt"><button class="gold">Save</button>${d.id?html`<button type="button" class="tx" onClick=${p.drop}>Remove</button>`:null}<button type="button" class="tx" onClick=${p.close}>Cancel</button></div></form>`;
}
function Cal(p){
  var pr=p.p,td=NU.today(),ds=(pr.dates||[]).filter(function(d){return d&&d.title;}),up=ds.filter(function(d){return !d.from||(d.to||d.from)>=td;}).sort(function(a,b){return String(a.from||'9').localeCompare(String(b.from||'9'));}),st=useState(null),ed=st[0],setEd=st[1],m=useState(0),off=m[0];
  var now=new Date(),mo=new Date(now.getFullYear(),now.getMonth()+off,1),y=mo.getFullYear(),mm=mo.getMonth(),first=(mo.getDay()+6)%7,len=new Date(y,mm+1,0).getDate(),cells=[];
  for(var i=0;i<first;i++)cells.push(null);for(i=1;i<=len;i++)cells.push(y+'-'+String(mm+1).padStart(2,'0')+'-'+String(i).padStart(2,'0'));
  function on(k){return ds.filter(function(d){return d.from&&d.from<=k&&(d.to||d.from)>=k;})[0];}
  function put(d){var a=NU.clone(pr.dates||[]),x=a.filter(function(q){return q.id===d.id;})[0];if(x)Object.assign(x,d);else a.push(d);NU.upd('projects',pr.id,{dates:a});setEd(null);}
  function form(d){return html`<${DateForm} key=${d.id||'new'} d=${d} put=${put} close=${function(){setEd(null);}} drop=${function(){var old=NU.clone(pr.dates||[]);NU.upd('projects',pr.id,{dates:old.filter(function(q){return q.id!==d.id;})});setEd(null);NU.toast('Removed: '+d.title,{label:'Undo',fn:function(){NU.upd('projects',pr.id,{dates:old});}});}}/>`;}
  return html`<section class="cal"><div class="cm"><div class="ch1"><button type="button" class="ib sm" aria-label="Month before" onClick=${function(){m[1](off-1);}}>${I('back',16)}</button><b>${mo.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</b><button type="button" class="ib sm flip" aria-label="Month after" onClick=${function(){m[1](off+1);}}>${I('back',16)}</button></div>
      <div class="cg" aria-hidden="true">${['M','T','W','T','F','S','S'].map(function(w){return html`<span class="w">${w}</span>`;})}${cells.map(function(k){if(!k)return html`<span></span>`;var d=on(k);return html`<span class=${cx('c',k===td&&'td',d&&'e '+(d.state||'fixed'),d&&d.from===k&&'s',d&&(d.to||d.from)===k&&'z')} title=${d?d.title:''}>${+k.slice(8)}</span>`;})}</div></div>
    <div class="ca">${up.length?up.map(function(d){return ed===d.id?html`<div key=${d.id}>${form(d)}</div>`:html`<button type="button" class="ce" key=${d.id} onClick=${function(){setEd(d.id);if(d.from){var a=d.from.split('-');m[1]((+a[0]-now.getFullYear())*12+(+a[1]-1-now.getMonth()));}}}><i class=${d.state||'fixed'}></i><span><b>${d.title}</b><span>${d.from?(d.state==='open'||d.state==='maybe'?(d.when||'around '+NU.fmtRange(d.from,d.to)):NU.fmtRange(d.from,d.to)):d.when||'no date yet'}${d.state==='open'?', dates open':d.state==='maybe'?', not decided':''}</span></span></button>`;}):html`<p class="empty">Nothing ahead.</p>`}
      ${ed==='new'?form({}):html`<button type="button" class="tx" onClick=${function(){setEd('new');}}>${I('plus',16)} Add a date</button>`}</div></section>`;
}
function ListPage(){
  var id=S.arg,p=NU.P(id),st=useState(false),more=st[0],setMore=st[1];
  if(!p)return html`<div class="col"><p class="empty">${S.loaded.projects?'This list is gone.':'Opening the list.'}</p></div>`;
  var L=function(){return NU.all('tasks').filter(function(t){return NU.isOpen(t)&&t.project===id;});},s=NU.sections(L()),open=s.today.concat(s.todo),done=NU.all('tasks').filter(function(t){return t.project===id&&t.state==='done';}).length;
  return html`<div class="col"><header class="top"><button type="button" class="emob" aria-label="Change the icon" title="Change the icon" onClick=${function(){setMore(!more);}}>${p.icon||html`<i class="dot"></i>`}</button><${Grow} key=${id} single=${true} class="h1" label="Name of the list" value=${p.name} onSave=${function(v){v=v.trim();if(v)NU.upd('projects',id,{name:v.slice(0,60)});}}/><button type="button" class="ib" aria-label="Options" aria-expanded=${more?'true':'false'} onClick=${function(){setMore(!more);}}>${I('dots')}</button></header>
    ${more?html`<div class="opt"><div class="eg">${EMO.map(function(e){return html`<button type="button" class=${p.icon===e?'on':''} onClick=${function(){NU.upd('projects',id,{icon:e});setMore(false);}}>${e}</button>`;})}</div><div class="bt"><button type="button" class="tx" onClick=${function(){NU.upd('projects',id,{look:p.look==='calendar'?'list':'calendar'});setMore(false);}}>${p.look==='calendar'?'Hide the calendar':'Show a calendar'}</button><button type="button" class="tx" onClick=${function(){NU.upd('projects',id,{archived:true});NU.go('home');NU.toast('Archived: '+p.name,{label:'Undo',fn:function(){NU.upd('projects',id,{archived:false});}});}}>Archive this list</button></div></div>`:null}
    <${Line} p=${p} big=${true} key=${'l'+id}/><${NextStep} p=${p}/>
    ${p.look==='calendar'?html`<${Cal} p=${p} key=${id}/>`:null}
    <${AddBox} o=${{project:id}} ph=${'Add to '+p.name}/><${Work}/>
    <${Section} k="todo" title="To do" keep=${true} items=${open} sec=${{k:'todo',list:L}} inList=${true} empty=${html`<p class="empty">Nothing open here.</p>`}/>
    <${Section} k="coming" title="Coming up" items=${s.coming} inList=${true}/><${Section} k="waiting" title="Waiting on others" items=${s.waiting} inList=${true} shut=${true}/>
    ${done?html`<button type="button" class="tx nl" onClick=${function(){S.doneOf=id;NU.go('done');}}>${done} done</button>`:null}</div>`;
}

/* ---------- suggestions and meetings ---------- */
function Sug(p){
  var x=p.x,pj=NU.P(x.project),m=x.m,src=m?NU.short(m.title||'A meeting',60)+', '+NU.fmtDay(x.at):x.p?x.p.name+', '+NU.fmtDay(x.at):NU.fmtDay(x.at),yes=x.kind==='update'?'Change it':x.kind==='done'?'Tick it off':x.kind==='today'?'Put on today':x.kind==='project'?'Make the list':'Add';
  return html`<div class="sg" key=${x.k}><div class="sb"><b>${x.title}</b>${x.why&&!p.bare?html`<span class="wy">${NU.short(x.why,220)}</span>`:null}${p.bare?null:html`<span class="src">${m&&NU.url(m.url)?html`<a href=${NU.url(m.url)} target="_blank" rel="noopener">${src}</a>`:src}${pj&&!x.p?' in '+pj.name:''}</span>`}</div>
    <div class="sa"><button type="button" class="pill" onClick=${function(){NU.sugYes(x);}}>${yes}</button><button type="button" class="ib sm" title="No" aria-label=${'No to '+x.title} onClick=${function(){NU.sugNo(x);}}>${I('x',15)}</button></div></div>`;
}
function Suggestions(){
  var a=NU.sugs(),fresh=a.filter(function(x){return NU.days(x.at)<=NU.FRESH;}),old=a.filter(function(x){return NU.days(x.at)>NU.FRESH;}),st=useState(false),al=useState({}),mt=S.tab==='meetings';
  useEffect(function(){if(S.loaded.meetings&&S.loaded.suggestions&&NU.newSugs())NU.setMeta('app',{sugSeenAt:NU.iso()});},[S.loaded.meetings,S.loaded.suggestions]);
  var G=[['m','From your meetings',fresh.filter(function(x){return x.m;})],['p','Next on your lists',fresh.filter(function(x){return x.p;})],['s','Found by Claude',fresh.filter(function(x){return x.s;})]].filter(function(g){return g[2].length;});
  return html`<div class="col"><header class="top"><h1>Suggestions</h1></header>
    <div class="tabs" role="tablist">${[['new','From Claude',fresh.length],['meetings','Meetings',0]].map(function(t){return html`<button type="button" role="tab" aria-selected=${S.tab===t[0]?'true':'false'} class=${S.tab===t[0]?'on':''} onClick=${function(){S.tab=t[0];NU.changed();}}>${t[1]}${t[2]?html`<span class="n">${t[2]}</span>`:null}</button>`;})}</div>
    ${mt?html`<${Meetings}/>`:html`${G.length?G.map(function(g){var L=al[0][g[0]]?g[2]:g[2].slice(0,6);return html`<section class="gs" key=${g[0]}><h2 class="dh">${g[1]}</h2>${L.map(function(x){return html`<${Sug} key=${x.k} x=${x}/>`;})}${g[2].length>L.length?html`<button type="button" class="tx nl" onClick=${function(){var o={};o[g[0]]=1;al[1](Object.assign({},al[0],o));}}>Show ${g[2].length-L.length} more</button>`:null}</section>`;}):html`<p class="empty">Nothing new. Claude adds what it finds in your meetings, mail and lists here. You say yes or no.</p>`}
      ${old.length?html`<div class="oldh"><button type="button" class="tx" aria-expanded=${st[0]?'true':'false'} onClick=${function(){st[1](!st[0]);}}>${old.length} from more than ${NU.FRESH} days ago</button><button type="button" class="tx" onClick=${function(){var keep=old.slice(),by={};keep.forEach(function(x){if(x.m)(by[x.m.id]=by[x.m.id]||[]).push(x.r.id);else NU.sugNo(x,true);});function turn(to){Object.keys(by).forEach(function(mid){var q=NU.get('meetings',mid),r=NU.clone(q.recs||[]);r.forEach(function(y){if(by[mid].indexOf(y.id)>=0){y.state=to;y.answeredAt=NU.iso();}});NU.upd('meetings',mid,{recs:r});});}turn('no');NU.toast(keep.length+' cleared.',{label:'Undo',fn:function(){turn('pending');keep.forEach(function(x){if(x.s)NU.upd('suggestions',x.s.id,{state:'pending',answeredAt:null});else if(x.p)NU.upd('projects',x.p.id,{nextNo:null});});}});}}>Clear them</button></div>${st[0]?old.map(function(x){return html`<${Sug} key=${x.k} x=${x}/>`;}):null}`:null}`}</div>`;
}
function Meetings(){
  var st=useState(25),a=NU.all('meetings').filter(function(m){return !m.hidden;}).sort(function(x,y){return String(y.at).localeCompare(String(x.at));});
  if(!a.length)return html`<p class="empty">No meetings read yet. Claude reads your Fathom recordings every night.</p>`;
  return html`${a.slice(0,st[0]).map(function(m){var op=S.mopen===m.id,rec=NU.sugs().filter(function(x){return x.m&&x.m.id===m.id;}),all=op||!m.summary;
    return html`<article class="mt" key=${m.id}><button type="button" class="mh" aria-expanded=${op?'true':'false'} onClick=${function(){S.mopen=op?null:m.id;NU.changed();}}><b>${m.title||'A meeting'}</b><span>${NU.fmtDay(m.at)}${m.mins?', '+m.mins+' min':''}${rec.length?html`<em>${rec.length} open</em>`:null}</span></button>
      ${op?html`<div class="mb">${m.private?html`<p class="soft">Private. Claude did not read this one.</p>`:html`<ul>${(m.summary||[]).map(function(s){return html`<li>${s}</li>`;})}</ul>`}${rec.map(function(x){return html`<${Sug} key=${x.k} x=${x} bare=${true}/>`;})}${NU.url(m.url)?html`<a class="tx" href=${NU.url(m.url)} target="_blank" rel="noopener">Open in Fathom</a>`:null}</div>`:null}</article>`;})}
    ${a.length>st[0]?html`<button type="button" class="tx nl" onClick=${function(){st[1](st[0]+40);}}>Show more</button>`:null}`;
}

/* ---------- done, settings ---------- */
function Done(){
  var a=NU.all('tasks').filter(function(t){return t.state!=='open'&&(!S.doneOf||t.project===S.doneOf);}).sort(function(x,y){return String(y.doneAt||'').localeCompare(String(x.doneAt||''));}),last='';
  return html`<div class="col"><header class="top"><h1>Done</h1><span class="date">${S.doneOf?listName(S.doneOf):a.length||''}</span></header>${S.doneOf?html`<button type="button" class="tx" onClick=${function(){S.doneOf=null;NU.changed();}}>Show all lists</button>`:null}
    ${a.length?a.map(function(t){var k=NU.dOf(t.doneAt),h=k!==last?html`<h2 class="dh">${NU.fmtD(k)||'Earlier'}</h2>`:null;last=k;return html`${h}<div class="row dn" key=${t.id} onClick=${function(){NU.open(t.id);}}><div class="rin"><${Tick} t=${t}/><div class="rb"><div class="r1"><button type="button" class="tt">${t.title}</button><span class="meta">${t.state==='dropped'?html`<span class="ls">Removed</span>`:null}${t.project?html`<span class="ls">${listName(t.project)}</span>`:null}</span></div></div></div></div>`;}):html`<p class="empty">Nothing ticked off yet.</p>`}</div>`;
}
function Sw(p){return html`<label class="swr"><span><b>${p.t}</b><span>${p.d}</span></span><input type="checkbox" role="switch" checked=${p.on} onChange=${p.fn}/></label>`;}
function Settings(){
  var item=(NU.get('meta','app')||{}).mondayItemId,ph=S.phone,inst=S.inst,keys=[['Type anywhere','adds a task'],['↑ ↓','move through the list'],['Enter','open the task'],['Space','tick it off'],['⌘ Enter','press its button'],['⌘ K','find something'],['Esc','close']];
  return html`<div class="col set"><header class="top"><h1>Settings</h1></header>
    <${Sw} t="Claude prepares new tasks" d="It looks in your mail, calendar, Teams and HubSpot as soon as you add one, and hands you the next step." on=${S.prep} fn=${function(){S.prep=!S.prep;NU.setMeta('app',{prep:S.prep});NU.changed();}}/>
    <${Sw} t="Sound" d="A short chime when you finish or send something." on=${S.sound} fn=${function(){S.sound=!S.sound;NU.ls('nextup.sound',S.sound?'1':'0');NU.changed();if(S.sound)NU.chime();}}/>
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
function Chips(p){
  var t=p.t,id=t.id,pj=NU.P(t.project),d=NU.dateOf(t),nl=useState(''),wv=useState(''),k=S.pop;
  function tg(n){S.pop=k===n?null:n;NU.changed();}function set(o){S.pop=null;NU.upT(id,o);}
  function day(v){set({due:v,when:v,snoozeUntil:null});}
  var mon=NU.plus(((8-new Date().getDay())%7)||7);
  return html`<div class="chips"><button type="button" class=${cx('chip',t.today&&'on')} aria-pressed=${t.today?'true':'false'} onClick=${function(){NU.star(id);}}>${I('star',15)}Today</button>
    <button type="button" class="chip" aria-expanded=${k==='date'?'true':'false'} onClick=${function(){tg('date');}}>${I('cal',15)}<span class=${d&&d<NU.today()?'late':''}>${d?NU.fmtD(d):'Date'}</span></button>
    <button type="button" class="chip" aria-expanded=${k==='list'?'true':'false'} onClick=${function(){tg('list');}}>${pj?html`<${Emo} p=${pj}/>${pj.name}`:html`${I('list',15)}List`}</button>
    <button type="button" class="chip" aria-expanded=${k==='wait'?'true':'false'} onClick=${function(){wv[1](t.waitingOn||'');tg('wait');}}>${I('clock',15)}${t.waitingOn?'Waiting on '+NU.short(t.waitingOn,30):'Waiting'}</button>
    ${k==='date'?html`<${Pop}><button type="button" onClick=${function(){day(NU.today());}}>Today</button><button type="button" onClick=${function(){day(NU.plus(1));}}>Tomorrow</button><button type="button" onClick=${function(){day(mon);}}>Monday</button><button type="button" onClick=${function(){day(NU.plus(30));}}>In a month</button><label class="pin">Pick a day<input type="date" value=${d} onChange=${function(e){if(NU.isDate(e.target.value))day(e.target.value);}}/></label>${d?html`<button type="button" class="mut" onClick=${function(){day(null);}}>No date</button>`:null}</${Pop}>`:null}
    ${k==='list'?html`<${Pop}><div class="scr">${NU.lists().map(function(l){return html`<button type="button" class=${l.id===t.project?'on':''} onClick=${function(){set({project:l.id});}}><${Emo} p=${l}/>${l.name}</button>`;})}</div>${t.project?html`<button type="button" class="mut" onClick=${function(){set({project:null});}}>No list</button>`:null}<form onSubmit=${function(e){e.preventDefault();if(nl[0].trim()){var n=NU.newList(nl[0]);nl[1]('');set({project:n});}}}><input value=${nl[0]} placeholder="New list" aria-label="New list" onInput=${function(e){nl[1](e.target.value);}}/></form></${Pop}>`:null}
    ${k==='wait'?html`<${Pop}><form onSubmit=${function(e){e.preventDefault();var w=wv[0].trim();set(w?{waitingOn:w,waitSince:NU.iso(),followUp:NU.workday(3),answered:null}:{waitingOn:'',followUp:null,answered:null});}}><input ref=${function(e){if(e&&!e._f){e._f=1;e.focus();}}} value=${wv[0]} placeholder="Who has it now?" aria-label="Who has it now" onInput=${function(e){wv[1](e.target.value);}}/><button class="gold">Save</button></form>${t.waitingOn?html`<label class="pin">Back on<input type="date" value=${t.followUp||''} onChange=${function(e){if(NU.isDate(e.target.value))NU.upT(id,{followUp:e.target.value});}}/></label><button type="button" class="mut" onClick=${function(){set({waitingOn:'',followUp:null,answered:null});}}>Not waiting any more</button>`:null}</${Pop}>`:null}</div>`;
}
function MsgCard(p){
  var t=p.t,id=t.id,m=p.m,x=m.msg,out=S.out[id],gap=NU.sendGap(x),ext=!NU.inApp(x),old=m.id.indexOf('old-')===0||!t.move||t.move.id!==m.id;
  function put(o){if(old)NU.upT(id,{move:Object.assign(NU.clone(m),{msg:Object.assign(NU.clone(x),o)}),moveAt:NU.iso()});else NU.upT(id,{move:{msg:o}});}
  return html`<div class="msg1"><div class="to">${x.reply?html`<span class="k">${x.all===false?'Reply to':'Reply to all'}</span><span>${x.all===false?x.to:x.who.map(function(q){return q.n+(q.c?' (cc)':'');}).join(', ')}</span>${x.who.length>1?html`<button type="button" class="tx sm" onClick=${function(){put({all:x.all===false,draftId:''});}}>${x.all===false?'Everyone instead':'Only '+String(x.to).split(' ')[0]}</button>`:null}`
      :html`<span class="k">${NU.CH[x.ch]} to</span>${ext?html`<span>${x.to||'choose there'}</span>`:html`${x.to?html`<span>${x.to}</span>`:null}<${Grow} key=${m.id+'a'} single=${true} spell=${false} class=${cx('inl',x.to&&'dim')} label="Address" placeholder="name@company.com" value=${x.addr} onSave=${function(v){put({addr:NU.emails(v).join(', '),draftId:''});}}/>`}`}</div>
    ${x.ch==='email'&&!x.reply?html`<div class="to"><span class="k">Subject</span><${Grow} key=${m.id+'s'} single=${true} class="inl" label="Subject" placeholder="Subject" value=${x.subject} onSave=${function(v){put({subject:v.trim(),draftId:''});}}/></div>`:x.reply?html`<div class="to"><span class="k">Subject</span><span>${x.subject}</span></div>`:null}
    <${Grow} key=${m.id+'b'} class="body" label="The message" value=${x.body} rows=${3} onSave=${function(v){put(Object.assign({body:v,draftId:''},x.was||v===x.body?{}:{was:x.body}));}}/>
    ${S.err[id]?html`<p class="er" role="alert">${S.err[id]}</p>`:null}
    <div class="bt">${S.asked[id]?html`<span class="soft">Did it go?</span><button type="button" class="gold" onClick=${function(){NU.wentOut(id);}}>Yes, sent</button><button type="button" class="tx" onClick=${function(){delete S.asked[id];NU.changed();}}>Not yet</button>`
      :out?out.live?html`<span class="soft">On its way<${Dots}/></span>`:html`<button type="button" class="line" onClick=${function(){NU.unsend(id);}}>Undo</button>`
      :html`${ext?html`<a class="gold" href=${NU.outUrl(x)} target="_blank" rel="noopener" onClick=${function(){if(x.ch==='linkedin')copy(x.body,'Copied. Paste it in LinkedIn.');NU.opened(id);}}>${NU.label(m)}</a>`:html`<button type="button" class="gold" disabled=${!!gap&&!S.err[id]&&false} onClick=${function(){if(document.activeElement)document.activeElement.blur();setTimeout(function(){NU.take(id);},0);}}>${x.reply?'Send the reply':'Send'}</button>`}<button type="button" class="tx" onClick=${function(){copy(x.body);}}>Copy</button><button type="button" class="tx" onClick=${function(){NU.noMove(id,m);if(NU.next)NU.next(id);}}>Not this</button>`}</div>
    ${ext||out?null:html`<p class="fine">Goes from ${NU.me.emails[0]||'your work address'}. ${x.then==='wait'?'Then the task waits for the answer.':''}</p>`}</div>`;
}
function MoveCard(p){
  var t=p.t,id=t.id,b=S.busy[id],m=NU.move(t),aw=NU.away(t),fr=useState('');
  if(b)return html`<div class="card busy" role="status"><p>${b.what}<${Dots}/></p><button type="button" class="tx" onClick=${b.stop}>Stop</button></div>`;
  if(!m&&!aw&&t.moveNote&&t.state==='open')return html`<p class="soft nn1">Claude looked${t.moveAt?' on '+NU.fmtDay(t.moveAt):''}. ${t.moveNote}</p>`;
  if(!m)return aw?html`<div class="card"><p>${aw.status==='working'?'Claude is working on it, on your Mac.':'Handed to Claude on your Mac at '+NU.fmtT(aw.since)+'.'}</p><p class="fine">It runs when your Mac is on, at least once an hour. The answer lands here.</p><div class="bt"><button type="button" class="tx" onClick=${function(){NU.upT(id,{claude:{status:'none',auto:true,full:false}});}}>Take it back</button></div></div>`:null;
  var no=html`<button type="button" class="tx" onClick=${function(){NU.noMove(id,m);NU.next(id);}}>${m.kind==='back'?'Wait longer':'Not this'}</button>`,body=null,out=S.out[id];
  if(m.kind==='message')body=html`<${MsgCard} t=${t} m=${m}/>`;
  else if(m.kind==='ask')body=html`<div class="opts">${m.ask.opts.map(function(o){return html`<button type="button" class="pill lg" onClick=${function(){NU.take(id,o);}}>${o}</button>`;})}</div><form class="fr" onSubmit=${function(e){e.preventDefault();if(fr[0].trim()){NU.take(id,fr[0].trim());fr[1]('');}}}><input value=${fr[0]} placeholder="Or answer in your own words" aria-label="Answer in your own words" onInput=${function(e){fr[1](e.target.value);}}/>${fr[0].trim()?html`<button class="send" aria-label="Answer">${I('up')}</button>`:null}</form>`;
  else if(m.kind==='invite')body=html`<div class="evb"><b>${m.inv.title}</b><span>${m.inv.start?NU.fmtT(m.inv.start)+(m.inv.end?' to '+NU.fmtT(m.inv.end).split(' ').pop():''):''}${m.inv.who?', from '+m.inv.who:''}</span></div>${S.err[id]?html`<p class="er">${S.err[id]}</p>`:null}<div class="bt">${out?html`<span class="soft">${out.live?'Answering':'In a moment'}<${Dots}/></span>`:html`<button type="button" class="gold" onClick=${function(){NU.invite(id,'accept');}}>Accept</button><button type="button" class="line" onClick=${function(){NU.invite(id,'tentative');}}>Maybe</button><button type="button" class="line" onClick=${function(){NU.invite(id,'decline');}}>Decline</button>${m.inv.link?html`<a class="tx" href=${m.inv.link} target="_blank" rel="noopener">Open in Outlook</a>`:null}${no}`}</div>`;
  else if(m.kind==='event')body=html`<div class="evb"><b>${m.ev.title}</b><span>${NU.fmtT(NU.evAt(m.ev,'start'))}${m.ev.end?' to '+NU.fmtT(NU.evAt(m.ev,'end')).split(' ').pop():''}${m.ev.names||m.ev.with.length?', with '+(m.ev.names||m.ev.with.join(', ')):''}</span>${m.ev.body?html`<span>${m.ev.body}</span>`:null}</div>${S.err[id]?html`<p class="er">${S.err[id]}</p>`:null}<div class="bt">${out?html`<span class="soft">On its way<${Dots}/></span>`:html`<button type="button" class="gold" onClick=${function(){NU.take(id);}}>${NU.label(m)}</button>${no}`}</div>`;
  else if(m.kind==='read')body=html`<div class=${cx('doc',!S.wide&&m.doc.text.length>900&&'cut')}><${Md} text=${m.doc.text}/></div>${!S.wide&&m.doc.text.length>900?html`<button type="button" class="tx" onClick=${function(){S.wide=true;NU.changed();}}>Read all of it</button>`:null}${m.doc.links.length?html`<ul class="lks">${m.doc.links.map(function(l){return html`<li><a href=${l.u} target="_blank" rel="noopener">${l.t||l.u}</a></li>`;})}</ul>`:null}<div class="bt"><button type="button" class="gold" onClick=${function(){S.wide=false;NU.gotIt(id);}}>Got it</button><button type="button" class="tx" onClick=${function(){copy(m.doc.text);}}>Copy</button>${dl?html`<button type="button" class="tx" onClick=${function(){save(NU.slug(m.doc.title)+'.md',m.doc.text);}}>Save as a file</button>`:null}</div>`;
  else if(m.kind==='steps')body=html`<ul class="pre">${m.steps.map(function(s){return html`<li>${s}</li>`;})}</ul><div class="bt"><button type="button" class="gold" onClick=${function(){NU.take(id);}}>Add steps</button>${no}</div>`;
  else if(m.kind==='link')body=html`<div class="bt"><a class="gold" href=${m.link.u} target="_blank" rel="noopener">${m.link.t||'Open'}</a>${no}</div>`;
  else if(m.kind==='done')body=html`<div class="bt"><button type="button" class="gold" onClick=${function(e){tick(id,e.currentTarget);}}>Tick it off</button>${no}</div>`;
  else if(m.kind==='wait')body=html`<p class="soft">Leaves your list and comes back ${NU.fmtD(m.wait.until)}${m.wait.addr?', or when they answer by mail':''}.</p><div class="bt"><button type="button" class="gold" onClick=${function(){NU.take(id);}}>Park it</button>${no}</div>`;
  else if(m.kind==='change')body=html`<p class="chg">${m.patch.title?html`<span>Title: <b>${m.patch.title}</b></span>`:null}${m.patch.due?html`<span>Date: <b>${NU.fmtD(m.patch.due)}</b></span>`:null}${m.patch.project?html`<span>List: <b>${listName(m.patch.project)}</b></span>`:null}${m.patch.waitingOn?html`<span>Waiting on: <b>${m.patch.waitingOn}</b></span>`:null}</p><div class="bt"><button type="button" class="gold" onClick=${function(){NU.take(id);}}>Change it</button>${no}</div>`;
  else if(m.kind==='back')body=html`<div class="bt"><button type="button" class="gold" onClick=${function(){NU.take(id);}}>${NU.label(m)}</button><button type="button" class="line" onClick=${function(){NU.upT(id,{waitingOn:'',followUp:null,answered:null});}}>I have it back</button>${no}</div>`;
  return html`<div class="card ready"><p class="say">${m.kind==='ask'?m.ask.q:m.say}</p>${m.from&&m.from.length||NU.days(m.at)>2?html`<p class="src">${(m.from||[]).join('. ')}${m.kind!=='back'&&NU.days(m.at)>2?((m.from||[]).length?'. ':'')+'Prepared '+NU.fmtDay(m.at):''}</p>`:null}${body}</div>`;
}
function Steps(p){
  var t=p.t,id=t.id,a=NU.steps(t),st=useState(''),dr=useRef(null);
  function put(x){NU.upT(id,{steps:x});}
  function add(v){var n=NU.parseSteps(v);if(n.length)put(NU.steps(NU.T(id)).concat(n));st[1]('');}
  if(!a.length&&!p.open)return null;
  return html`<section class="steps"><h3>Steps${NU.stepLine(t)?html`<span class="n">${NU.stepLine(t)}</span>`:null}</h3>
    ${a.map(function(s,i){return s.h?html`<div class="sth" key=${s.id}><${Grow} single=${true} class="stt" label="Heading" value=${s.text} onSave=${function(v){var x=NU.clone(a);if(v.trim())x[i].text=v.trim();else x.splice(i,1);put(x);}}/></div>`:html`<div class=${cx('st1',s.done&&'ok')} key=${s.id} draggable=${!narrow()} onDragStart=${function(e){dr.current=i;e.stopPropagation();}} onDragOver=${function(e){if(dr.current!=null)e.preventDefault();}} onDrop=${function(e){e.stopPropagation();e.preventDefault();var f=dr.current;dr.current=null;if(f==null||f===i)return;var x=NU.clone(a),m=x.splice(f,1)[0];x.splice(i,0,m);put(x);}}>
      <button type="button" class=${cx('tick sm',s.done&&'on')} aria-label=${(s.done?'Not done: ':'Done: ')+s.text} onClick=${function(e){var x=NU.clone(a);x[i].done=!s.done;put(x);if(!s.done)NU.chime();}}>${I('check',11)}</button>
      <${Grow} single=${true} class="stt" label="Step" value=${s.text} onSave=${function(v){var x=NU.clone(NU.steps(NU.T(id))),j=x.findIndex(function(q){return q.id===s.id;});if(j<0)return;if(v.trim())x[j].text=v.trim();else x.splice(j,1);put(x);}}/><button type="button" class="ib sm rm" aria-label=${'Remove '+s.text} onClick=${function(){put(a.filter(function(q){return q.id!==s.id;}));}}>${I('x',14)}</button></div>`;})}
    <div class="st1 new"><span class="tick sm"></span><input id="step-new" value=${st[0]} placeholder=${a.length?'Next step':'First step. Paste a whole list if you have one.'} aria-label="Add a step" onInput=${function(e){st[1](e.target.value);}} onPaste=${function(e){var v=(e.clipboardData||{getData:function(){return '';}}).getData('text');if(/\n/.test(v)){e.preventDefault();add(v);}}} onKeyDown=${function(e){if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add(st[0]);}}} onBlur=${function(){if(st[0].trim())add(st[0]);}}/></div></section>`;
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
function openFile(f){
  if(f.text!=null){S.reader={title:f.name,text:String(f.text)};NU.changed();return;}
  if(!f.id){if(NU.url(f.url))window.location.href=f.url;return;}
  fetch('/_blob/'+f.id).then(function(r){if(!r.ok)throw 0;return f.b64?r.text().then(function(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;}):r.blob();}).then(function(d){save(f.name||'file',d);},function(){NU.toast('The file could not be read.');});
}
function Earlier(p){
  var a=(S.thread[p.t.id]||[]).filter(function(m){return m.text||(m.files||[]).length||m.send;}).slice().reverse(),st=useState(false),W={me:'You',claude:'Claude',app:'Done'};
  if(!a.length)return null;
  return html`<section class="ear"><button type="button" class="tx" aria-expanded=${st[0]?'true':'false'} onClick=${function(){st[1](!st[0]);}}>${st[0]?'Hide what was said before':a.length+' earlier '+NU.pl(a.length,'message')}</button>
    ${st[0]?a.map(function(m){return html`<div class=${cx('em',m.by)} key=${m.id}><span class="src">${m.via==='app14-go'?'Handed to your Mac':W[m.by]||'Claude'}, ${NU.fmtT(m.t)}</span>${m.text?html`<${Md} text=${NU.short(m.text,2500)}/>`:null}${m.send?html`<p class="quo">${NU.short(m.send.body,900)}</p>`:null}${(m.files||[]).map(function(f){return html`<button type="button" class="fl" onClick=${function(){openFile(f);}}>${I('file',15)}${f.name}</button>`;})}</div>`;}):null}</section>`;
}
function Tell(p){
  var t=p.t,id=t.id,k='tell'+id,v=S.drafts[id]||'',ref=useRef(null),fi=useRef(null),b=S.busy[id];
  function set(x){S.drafts[id]=x;NU.changed();}
  useLayoutEffect(function(){var e=ref.current;if(!e)return;e.style.height='auto';e.style.height=Math.min(e.scrollHeight,190)+'px';});
  function go(){var x=String(S.drafts[id]||'').trim();if(!x||S.busy[id])return;if(S.listening&&dict){try{dict.stop();}catch(e){}}set('');
    NU.solve(id,x);}
  return html`<div class="tell">${v||b||S.run||!NU.hasClaude()?null:html`<div class="qk"><button type="button" class="line" onClick=${function(){NU.solve(id,'',{hint:'Look again with fresh eyes. Find what has happened and hand ~N~ the move that finishes this.'});}}>Solve it</button><button type="button" class="line" onClick=${function(){NU.solve(id,'',{hint:'~N~ wants this broken into steps. Look up what you need, then answer with the kind "steps".'});}}>Break into steps</button></div>`}
    <div class=${cx('add tl',v&&'has')}><textarea ref=${ref} id="tell" rows="1" value=${v} placeholder="Tell Claude what to do" aria-label="Tell Claude what to do" onPaste=${function(e){var c=e.clipboardData;if(c&&c.files&&c.files.length){e.preventDefault();addFiles(id,c.files);}}} onInput=${function(e){set(e.target.value);}} onKeyDown=${function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();go();}else if(e.key==='Escape'){e.stopPropagation();e.target.blur();}}}/>
      ${assets?html`<button type="button" class="ib" title="Add a file" aria-label="Add a file" onClick=${function(){fi.current.click();}}>${I('clip')}</button><input ref=${fi} type="file" multiple hidden onChange=${function(e){addFiles(id,e.target.files);e.target.value='';}}/>`:null}
      <${Mic} k=${k} get=${function(){return S.drafts[id]||'';}} set=${set}/>${v.trim()?html`<button type="button" class="send" aria-label="Tell Claude" disabled=${!!b} onClick=${go}>${I('up')}</button>`:null}</div></div>`;
}
/* What the user said when the user added it. Claude's summary of it only when the user's own words are missing. */
function Said(p){
  var t=p.t,w=String(t.words||'').replace(/\s+/g,' ').trim(),own=w&&w!==t.title;
  if(!own&&!t.why)return html`<p class="src ad">Added ${NU.fmtDay(t.createdAt)}</p>`;
  return html`<section class="said"><p class="quo">${own?NU.short(t.words,900):t.why}</p><span class="src">${own?'You said this ':'Added '}${NU.fmtDay(t.createdAt)}</span></section>`;
}
function Pane(){
  var t=NU.T(S.sel),st=useState({}),op=st[0];
  if(S.reader)return html`<aside class="pane wide" aria-label=${S.reader.title}><div class="ph"><button type="button" class="ib" aria-label="Back to the task" onClick=${function(){S.reader=null;NU.changed();}}>${I('back')}</button><b class="rt">${S.reader.title}</b><button type="button" class="tx" onClick=${function(){copy(S.reader.text);}}>Copy</button></div><div class="pb"><${Md} text=${S.reader.text}/></div></aside>`;
  if(!t)return html`<aside class="pane"><div class="ph"><span></span><button type="button" class="ib" aria-label="Close" onClick=${NU.close}>${I('x')}</button></div><div class="pb"><p class="empty">${S.loaded.tasks&&S.loaded.closed?'This task is not here any more.':'Opening the task.'}</p></div></aside>`;
  var id=t.id,run=S.run,showSteps=NU.steps(t).length>0||op.steps===id,showNotes=!!t.notes||op.notes===id,wide=S.wide&&(NU.move(t)||{}).kind==='read',up=S.live['f'+id];
  return html`<aside class=${cx('pane',wide&&'wide')} aria-label=${t.title} onDragOver=${function(e){if(!S.drag&&e.dataTransfer&&Array.prototype.indexOf.call(e.dataTransfer.types||[],'Files')>=0)e.preventDefault();}} onDrop=${function(e){var f=e.dataTransfer&&e.dataTransfer.files;if(!S.drag&&f&&f.length){e.preventDefault();addFiles(id,f);}}}>
    <div class="ph">${narrow()?html`<button type="button" class="ib" aria-label="Back to the list" onClick=${NU.close}>${I('back')}</button>`:null}<${Tick} t=${t} big=${true}/>${run?html`<span class="rn">${run.i+1} of ${run.n}</span>`:html`<span class="rn"></span>`}${run?html`<button type="button" class="tx" onClick=${function(){NU.next(id);}}>Skip</button>`:null}
      <button type="button" class="ib" aria-label="Remove this task" title="Remove this task" onClick=${function(){NU.dropTask(id);NU.close();}}>${I('bin')}</button>${narrow()?null:html`<button type="button" class="ib" aria-label="Close" title="Close" onClick=${NU.close}>${I('x')}</button>`}</div>
    <div class="pb" key=${id}><${Grow} single=${true} class="tl1" label="Title" value=${t.title} onSave=${function(v){v=v.replace(/\s+/g,' ').trim();if(v)NU.upT(id,{title:v.slice(0,300)});}}/>
      <${Chips} t=${t}/><${Safe} v=${t.updatedAt}><${MoveCard} t=${t}/></${Safe}>
      ${showSteps?html`<${Steps} t=${t} open=${true}/>`:null}
      ${showNotes?html`<section class="notes"><h3>Notes</h3><${Grow} class="nt" label="Notes" placeholder="Anything to remember" value=${t.notes||''} rows=${2} onSave=${function(v){NU.upT(id,{notes:v});}}/></section>`:null}
      ${(t.files||[]).length||up?html`<section class="fls"><h3>Files</h3>${(t.files||[]).map(function(f,i){return html`<span class="flw"><button type="button" class="fl" onClick=${function(){openFile(f);}}>${I('file',15)}${f.name}</button><button type="button" class="ib sm" aria-label=${'Remove '+f.name} onClick=${function(){NU.upT(id,{files:t.files.filter(function(q,j){return j!==i;})});}}>${I('x',13)}</button></span>`;})}${up?html`<span class="soft">Adding<${Dots}/></span>`:null}</section>`:null}
      ${showSteps&&showNotes?null:html`<div class="more">${showSteps?null:html`<button type="button" class="tx" onClick=${function(){st[1](Object.assign({},op,{steps:id}));setTimeout(function(){var e=document.getElementById('step-new');if(e)e.focus();},30);}}>${I('plus',15)} Steps</button>`}${showNotes?null:html`<button type="button" class="tx" onClick=${function(){st[1](Object.assign({},op,{notes:id}));setTimeout(function(){var e=document.querySelector('.nt');if(e)e.focus();},30);}}>${I('plus',15)} Notes</button>`}</div>`}
      <${Said} t=${t}/>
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
    NU.all('meetings').filter(function(m){return !m.hidden&&!m.private&&hit(m.title+' '+(m.summary||[]).join(' '));}).sort(function(a,b){return String(b.at).localeCompare(String(a.at));}).slice(0,5).forEach(function(m){res.push({k:m.id,t:m.title,s:'Meeting, '+NU.fmtDay(m.at),f:function(){S.tab='meetings';S.mopen=m.id;NU.go('suggestions');}});});
    if(!res.length)res.push({k:'add',t:'Add "'+NU.short(S.q,60)+'" as a task',s:'',f:function(){var v=S.q;S.q='';S.search=false;NU.go('home');NU.capture(v);}});
  }
  var n=Math.min(i,Math.max(0,res.length-1));
  return html`<div class="ov" onMouseDown=${function(e){if(e.target===e.currentTarget){S.search=false;NU.changed();}}}><div class="fd" role="dialog" aria-label="Find"><div class="fi">${I('find')}<input ref=${ref} value=${S.q} placeholder="Find a task, a list or a meeting" aria-label="Find" onInput=${function(e){S.q=e.target.value;st[1](0);NU.changed();}} onKeyDown=${function(e){if(e.key==='ArrowDown'){e.preventDefault();st[1](Math.min(n+1,res.length-1));}else if(e.key==='ArrowUp'){e.preventDefault();st[1](Math.max(0,n-1));}else if(e.key==='Enter'&&res[n]){e.preventDefault();S.search=false;res[n].f();}else if(e.key==='Escape'){e.stopPropagation();S.search=false;NU.changed();}}}/><button type="button" class="ib" aria-label="Close" onClick=${function(){S.search=false;NU.changed();}}>${I('x')}</button></div>
    <div class="fr1">${res.map(function(r,j){return html`<button type="button" key=${r.k} class=${cx(j===n&&'on',r.d&&'dn')} onClick=${function(){S.search=false;r.f();}}><span>${r.ic?r.ic+' ':''}${r.t}</span><span class="src">${r.s}</span></button>`;})}</div></div></div>`;
}

/* ---------- the frame ---------- */
function Nav(p){var on=S.view===p.v&&(p.v!=='p'||S.arg===p.a),d=S.drag&&p.drop;return html`<button type="button" class=${cx('nv',on&&'on',d&&S.drag.nav===p.a&&'dr')} aria-current=${on?'page':null} onClick=${function(){if(p.v==='done')S.doneOf=null;NU.go(p.v,p.a);}} onDragOver=${function(e){if(!S.drag||!p.drop)return;e.preventDefault();if(S.drag.nav!==p.a){S.drag.nav=p.a;S.drag.over=null;NU.changed();}}} onDragLeave=${function(){if(S.drag&&S.drag.nav===p.a){S.drag.nav=null;NU.changed();}}} onDrop=${function(e){if(!S.drag||!p.drop)return;e.preventDefault();var id=S.drag.id;S.drag=null;NU.upT(id,{project:p.a});NU.toast('Moved to '+p.children[1]+'.');}}>${p.children[0]}<span class="nn">${p.children[1]}</span>${p.n?html`<span class="n">${p.n}</span>`:null}</button>`;}
/* The page that says what changed in the app and what comes next. A dot when something is new since the user last looked. */
function News(){
  var m=NU.get('meta','news'),a=NU.get('meta','app'),u=NU.url(m&&m.url);if(u.indexOf('https://claude.ai/')!==0)return null;
  /* The dot goes when the user has looked, here or straight on the page (seen, which the app's owner carries over). */
  var fresh=String(m.t||'')>String((a&&a.newsSeenAt)||'')&&String(m.t||'')>String(m.seen||'');
  return html`<a class="nv" href=${u} target="_blank" rel="noopener" onClick=${function(){if(fresh)NU.setMeta('app',{newsSeenAt:NU.iso()});}}>${I('news')}<span class="nn">What's new</span>${fresh?html`<i class="nd" title="Something changed"></i>`:null}</a>`;
}
function Side(){
  var f=NU.newSugs();
  return html`<nav class="side" aria-label="Menu"><div class="br"><span class="lg">NEXT <b>Up</b></span><button type="button" class="ib" title="Find (⌘K)" aria-label="Find" onClick=${function(){S.search=true;S.q='';NU.changed();}}>${I('find')}</button></div>
    <${Nav} v="home">${I('list')}${'Next up'}</${Nav}><${Nav} v="suggestions" n=${f||''}>${I('bulb')}${'Suggestions'}</${Nav}>
    <div class="sl"><button type="button" onClick=${function(){NU.go('lists');}} class=${S.view==='lists'?'on':''}>Lists</button><button type="button" class="ib sm" title="All lists and where they stand" aria-label="All lists and where they stand" onClick=${function(){NU.go('lists');}}>${I('grid',15)}</button></div>
    <div class="ll">${NU.lists().map(function(p){return html`<${Nav} v="p" a=${p.id} key=${p.id} drop=${true} n=${NU.count(p.id)}>${html`<${Emo} p=${p}/>`}${p.name}</${Nav}>`;})}</div>
    <div class="sf"><${Nav} v="done">${I('done')}${'Done'}</${Nav}><${News}/><${Nav} v="settings">${I('gear')}${'Settings'}</${Nav}></div></nav>`;
}
function Bar(){
  var f=NU.newSugs(),b=function(v,ic,l,n){return html`<button type="button" class=${S.view===v||(v==='lists'&&S.view==='p')?'on':''} aria-label=${l} onClick=${function(){NU.go(v);}}>${I(ic,22)}<span>${l}</span>${n?html`<i>${n}</i>`:null}</button>`;};
  return html`<nav class="bar" aria-label="Menu">${b('home','list','Next up')}${b('suggestions','bulb','Suggestions',f)}<button type="button" class="big" aria-label="Add a task" onClick=${function(){S.sheet=true;NU.changed();}}>${I('plus',26)}</button>${b('lists','grid','Lists')}<button type="button" aria-label="Find" onClick=${function(){S.search=true;S.q='';NU.changed();}}>${I('find',22)}<span>Find</span></button></nav>`;
}
function Sheet(){return html`<div class="ov low" onMouseDown=${function(e){if(e.target===e.currentTarget){S.sheet=false;NU.changed();}}}><div class="sht" role="dialog" aria-label="Add a task"><${AddBox} sheet=${true} o=${S.view==='p'?{project:S.arg}:{}} ph="Say or type it. One thing or many."/><p class="fine">Use the microphone on your keyboard to speak. Claude sorts it.</p><div class="bt"><button type="button" class="gold" disabled=${!S.cap.trim()} onClick=${function(){addNow(S.view==='p'?{project:S.arg}:{});S.sheet=false;NU.changed();}}>Add</button><button type="button" class="tx" onClick=${function(){S.sheet=false;NU.changed();}}>Cancel</button></div></div></div>`;}
function Toast(){var t=S.toast;return html`<div class="tw1" role="status" aria-live="polite">${t?html`<div class="toast" key=${t.k}><span>${t.msg}</span>${t.label?html`<button type="button" onClick=${function(){var f=t.fn;NU.toast('');if(f)f();}}>${t.label}</button>`:null}</div>`:null}</div>`;}
function App(){
  var V={home:Home,lists:Lists,p:ListPage,suggestions:Suggestions,done:Done,phone:Phone,settings:Settings}[S.view]||Home,ready=S.loaded.tasks||S.cached||S.demo;
  return html`<div class=${cx('app',S.sel&&'haspane',S.wide&&'widep',S.listening&&'hear')}><${Side}/>
    <main id="main">${S.saveErr?html`<p class="note" role="status">Not saved yet. The app keeps trying.</p>`:S.dbdown&&!S.loaded.tasks?html`<p class="note">The list cannot be reached right now${S.cached?'. This is how it looked last time.':'.'}</p>`:null}
      ${ready?html`<${Safe} key=${S.view+(S.arg||'')} alt=${html`<div class="col"><header class="top"><h1>Next up</h1></header><p class="empty">This page did not open. Your list is safe.</p><button type="button" class="line" onClick=${function(){location.reload();}}>Open it again</button></div>`}><${V}/></${Safe}>`:html`<div class="col"><header class="top"><h1>Next up</h1></header><p class="empty">${S.slow?'Your list is slow to arrive. It should come any moment.':'Opening your list.'}</p></div>`}</main>
    ${S.sel||S.reader?html`<${Safe} key=${'pane'+(S.sel||'')} alt=${html`<aside class="pane"><div class="ph"><span></span><button type="button" class="ib" aria-label="Close" onClick=${NU.close}>${I('x')}</button></div><div class="pb"><p class="empty">This task did not open. The rest of your list is fine.</p></div></aside>`}><${Pane}/></${Safe}>`:null}<${Bar}/>${S.search?html`<${Find}/>`:null}${S.sheet?html`<${Sheet}/>`:null}<${Toast}/></div>`;
}

/* ---------- keys ---------- */
function visible(){return Array.prototype.map.call(document.querySelectorAll('#main .row[data-id]'),function(e){return e.dataset.id;});}
document.addEventListener('keydown',function(e){
  var el=document.activeElement,inp=el&&(/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||el.isContentEditable),mod=e.metaKey||e.ctrlKey;
  if(mod&&(e.key==='k'||e.key==='K')){e.preventDefault();S.search=!S.search;S.q='';NU.changed();return;}
  if(mod&&e.key==='Enter'&&!inp){var c=S.sel||S.cur,t=c&&NU.T(c),m=t&&NU.move(t);if(m){e.preventDefault();if(m.kind==='done')tick(c,document.querySelector('.row[data-id="'+c+'"] .tick'));else if(m.kind==='ask')NU.open(c);else if(m.kind==='message'&&S.sel!==c&&!NU.fitsRow(m))NU.open(c);else if(m.kind==='message'&&!NU.inApp(m.msg))NU.open(c);else if(m.kind==='link')NU.open(c);else NU.take(c);}return;}
  if(e.key==='Escape'){if(S.pop){S.pop=null;NU.changed();}else if(S.search||S.sheet){S.search=S.sheet=false;NU.changed();}else if(S.reader){S.reader=null;NU.changed();}else if(S.sel)NU.close();else if(inp)el.blur();return;}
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
NU.onMeta=function(){
  var a=NU.get('meta','app');if(a&&a.prep===false)S.prep=false;else if(a&&a.prep===true)S.prep=true;
  if(a&&a.count===false)S.count=false;else if(a&&a.count===true)S.count=true;
  var d=NU.get('meta','day');if(!S.day&&d&&d.date===NU.today()&&d.state==='ready'&&Array.isArray(d.picks)&&d.picks.length)S.day={state:'ready',meta:true,picks:d.picks.slice(0,5).map(function(x){return {id:x.id,why:NU.short(NU.clean(x.why),80),on:true};})};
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
  if(!(c&&typeof c.use==='function')){NU.connect(null);return;}
  get('db').then(function(d){NU.connect(d);if(S.sel)NU.watchThread(S.sel);});
  get('sample').then(function(s){NU.setSample(s);NU.onLoaded();});
  get('mcp').then(function(m){NU.setMcp(m);NU.onLoaded();});
  get('permissions').then(NU.setPerm).then(NU.onLoaded);
  get('dictation').then(dictUp);get('assets').then(function(a){assets=a;NU.changed();});get('downloads').then(function(d){dl=d;NU.changed();});get('desktop').then(deskUp);
  document.addEventListener('visibilitychange',function(){if(document.hidden)return;NU.changed();NU.maybeIngest();NU.checkWaiting();NU.catchUp();});
  window.addEventListener('online',function(){setTimeout(NU.catchUp,3000);});
  setInterval(function(){if(!document.hidden)NU.changed();},60000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
