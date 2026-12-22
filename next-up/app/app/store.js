/* NEXT Up, version 14. The store: the user's data on the screen at once, saved behind it.
   Every change shows first and is written after. What is not saved yet waits in this browser and is sent again. */
(function(){
'use strict';
var NU=window.NU={},S=NU.S={
  loaded:{},cached:false,dbdown:false,slow:false,demo:false,saveErr:null,
  view:'home',arg:null,sel:null,q:'',search:false,toast:null,
  busy:{},live:{},phone:{state:'idle'},run:null,day:null,count:false,prep:true,sound:true,
  thread:{},drafts:{},cap:'',capWork:[],desk:null
};
NU.V='14.11-team.1';
var TAB=NU.TAB=Math.random().toString(36).slice(2,10);
/* The same window after a reload is the same holder of a lock, so it never waits for itself. */
NU.SEAT=(function(){try{var k=sessionStorage.getItem('nu14.seat');if(!k){k=TAB;sessionStorage.setItem('nu14.seat',k);}return k;}catch(e){return TAB;}})();

/* ---------- small helpers ---------- */
NU.uid=function(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);};
NU.clone=function(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));};
NU.iso=function(ms){return new Date(ms==null?Date.now():ms).toISOString();};
NU.pl=function(n,w){return n===1?w:w+'s';};
NU.short=function(s,n){s=String(s==null?'':s);return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'').trim()+'…':s;};
/* Claude's words never carry a long dash. The user's own words are left as the user wrote them. */
NU.nodash=function(s){return String(s==null?'':s).replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g,'$1 to $2').replace(/\s*[\u2013\u2014]\s*/g,', ');};
NU.clean=function(s){return NU.nodash(s).replace(/\s+/g,' ').trim();};
NU.text=function(s){return NU.nodash(s).replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();};
NU.url=function(u){u=String(u||'').trim();return /^https:\/\//i.test(u)?u:'';};
NU.emails=function(s){return (Array.isArray(s)?s:String(s||'').split(/[,;\s]+/)).map(function(x){return String(x||'').replace(/^<|>$/g,'').trim().toLowerCase();}).filter(function(x,i,a){return /^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$/.test(x)&&a.indexOf(x)===i;});};
function p2(n){return String(n).padStart(2,'0');}
NU.dOf=function(v){if(!v)return '';var d=v instanceof Date?v:new Date(v);if(isNaN(d))return '';return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());};
NU.today=function(){return NU.dOf(new Date());};
NU.isDate=function(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||''));};
NU.dnum=function(s){var p=String(s||'').split('-');return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5);};
NU.dstr=function(n){var d=new Date(n*864e5);return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate());};
NU.plus=function(n,from){return NU.dstr(NU.dnum(from||NU.today())+n);};
/* n working days from today */
NU.workday=function(n){var d=NU.dnum(NU.today());while(n>0){d++;var w=new Date(d*864e5).getUTCDay();if(w&&w!==6)n--;}return NU.dstr(d);};
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
NU.MON=MON;NU.WD=WD;
NU.fmtD=function(k){
  if(!NU.isDate(k))return '';
  var n=NU.dnum(k)-NU.dnum(NU.today()),p=k.split('-'),w=WD[new Date(NU.dnum(k)*864e5).getUTCDay()];
  if(n===0)return 'Today';if(n===1)return 'Tomorrow';if(n===-1)return 'Yesterday';
  if(n>1&&n<7)return w;
  return (Math.abs(n)<60?w+' ':'')+(+p[2])+' '+MON[+p[1]-1]+(p[0]!==String(new Date().getFullYear())?' '+p[0]:'');
};
NU.fmtDay=function(v){var k=NU.dOf(v);if(!k)return '';var p=k.split('-');return (+p[2])+' '+MON[+p[1]-1]+(p[0]!==String(new Date().getFullYear())?' '+p[0]:'');};
NU.fmtT=function(v){var d=new Date(v);if(isNaN(d))return '';var k=NU.dOf(d),h=p2(d.getHours())+':'+p2(d.getMinutes());return k===NU.today()?h:NU.fmtD(k)+' '+h;};
NU.fmtRange=function(a,b){
  if(!NU.isDate(a))return '';if(!NU.isDate(b))b=a;
  var x=a.split('-'),y=b.split('-'),yr=String(new Date().getFullYear()),B=(+y[2])+' '+MON[+y[1]-1]+(y[0]!==yr?' '+y[0]:'');
  if(a===b)return B;if(x[0]===y[0]&&x[1]===y[1])return (+x[2])+' to '+B;
  return (+x[2])+' '+MON[+x[1]-1]+(x[0]!==y[0]?' '+x[0]:'')+' to '+B;
};
NU.days=function(v){return Math.floor((Date.now()-new Date(v||0).getTime())/864e5);};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
NU.ls=ls;

/* ---------- documents: what the database said, with the user's latest changes on top ---------- */
var base={},docs={},pend={},known={},chain={},seq=0,db=null,dbGo,dbReady=new Promise(function(r){dbGo=r;}),closed=new Map();
['tasks','projects','suggestions','captures','meetings','meta','recent'].forEach(function(c){base[c]=new Map();docs[c]=new Map();});
function merge(o,p){Object.keys(p).forEach(function(k){var v=p[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))merge(o[k],v);else o[k]=v;});return o;}
function refresh(col){
  var m=new Map(),pre=col+'/';
  base[col].forEach(function(d,id){m.set(id,d);});
  Object.keys(pend).forEach(function(path){
    if(path.indexOf(pre)!==0)return;
    var id=path.slice(pre.length),cur=m.get(id)||known[path];
    pend[path].forEach(function(e){
      if(e.op==='set')cur=Object.assign(NU.clone(e.data),{id:id});
      else if(e.op==='delete')cur=null;
      else if(cur)cur=merge(NU.clone(cur),NU.clone(e.data));
    });
    if(cur){m.set(id,cur);known[path]=cur;}else m.delete(id);
  });
  docs[col]=m;NU.changed(col);
}
var due=false;
NU.changed=function(){if(due)return;due=true;(window.requestAnimationFrame||setTimeout)(function(){due=false;if(NU.render)NU.render();});};
NU.all=function(col){return Array.from(docs[col].values());};
NU.get=function(col,id){return docs[col].get(id)||null;};
NU.T=function(id){return NU.get('tasks',id);};
NU.P=function(id){return id?NU.get('projects',id):null;};

/* ---------- writing ---------- */
var OUT='nu14.out.',lsT=null;
function outSave(){clearTimeout(lsT);lsT=setTimeout(function(){var a=[];Object.keys(pend).forEach(function(p){pend[p].forEach(function(e){if(!e.done)a.push({op:e.op,path:p,data:e.data,at:e.at});});});ls(OUT+TAB,a.length?JSON.stringify(a):null);},60);}
var FINAL={invalid_argument:1,invalid_request:1,not_found:1,permission_denied:1,failed_precondition:1,bad_request:1,too_large:1};
function drop(path,e){var a=pend[path];if(!a)return;var i=a.indexOf(e);if(i>=0)a.splice(i,1);if(!a.length)delete pend[path];refresh(path.split('/')[0]);}
function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
async function push(path,e){
  for(var k=0;;k++){
    await dbReady;
    if(!db){e.done=true;return true;}
    try{
      var ref=db.doc(path);
      if(e.op==='set')await ref.set(e.data);else if(e.op==='delete')await ref.delete();else await ref.update(e.data);
      e.done=true;if(S.saveErr){S.saveErr=null;NU.changed();}
      outSave();setTimeout(function(){drop(path,e);},1500);return true;
    }catch(err){
      var c=String(err&&err.code||'');
      if(FINAL[c]){drop(path,e);outSave();console.warn('NEXT Up: not saved',path,c,err&&err.message);NU.toast('That change could not be saved.');return false;}
      S.saveErr=c||'offline';NU.changed();
      await wait(Math.min(30000,900*Math.pow(2,k)));
    }
  }
}
NU.write=function(op,path,data){
  data=NU.clone(data)||{};delete data.id;
  var e={n:++seq,op:op,data:data,done:false,at:Date.now()};
  (pend[path]=pend[path]||[]).push(e);refresh(path.split('/')[0]);outSave();
  var run=function(){return push(path,e);};
  chain[path]=(chain[path]||Promise.resolve()).then(run,run);
  return chain[path];
};
NU.set=function(col,id,d){return NU.write('set',col+'/'+id,d);};
NU.upd=function(col,id,d){return NU.write('update',col+'/'+id,d);};
NU.upT=function(id,d){d=Object.assign({updatedAt:NU.iso()},d);return NU.upd('tasks',id,d);};
NU.setMeta=function(id,part){var cur=NU.get('meta',id);return cur?NU.upd('meta',id,part):NU.set('meta',id,part);};
NU.unsaved=function(){var n=0;Object.keys(pend).forEach(function(p){pend[p].forEach(function(e){if(!e.done)n++;});});return n;};
/* Changes another window did not get to save. Only recent ones, so an old change never lands on newer data. */
function adopt(){
  var keys=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(OUT)===0&&k!==OUT+TAB)keys.push(k);}}catch(e){}
  keys.forEach(function(k){var a=null;try{a=JSON.parse(ls(k)||'[]');}catch(e){}
    if(!a||!a.length){ls(k,null);return;}
    var newest=Math.max.apply(null,a.map(function(x){return x.at||0;}));
    if(Date.now()-newest<45000)return;
    ls(k,null);if(Date.now()-newest>864e5)return;
    a.forEach(function(x){NU.write(x.op,x.path,x.data);});
  });
}

/* ---------- a picture of the list kept in this browser, so the app opens with it ---------- */
var SNAP='nu14.snap',snT=null;
function snapSave(){
  if(S.demo||S.cached)return;clearTimeout(snT);
  snT=setTimeout(function(){
    if(!S.loaded.tasks||!S.loaded.projects)return;
    var o={v:1,at:Date.now(),tasks:NU.all('tasks').filter(function(t){return t.state==='open';}),projects:NU.all('projects'),meta:NU.all('meta')};
    try{ls(SNAP,JSON.stringify(o));}catch(e){}
  },2500);
}
NU.snapLoad=function(){
  try{var o=JSON.parse(ls(SNAP)||'null');if(!o||o.v!==1||Date.now()-o.at>30*864e5)return;
    o.tasks.forEach(function(t){base.tasks.set(t.id,t);});o.projects.forEach(function(t){base.projects.set(t.id,t);});o.meta.forEach(function(t){base.meta.set(t.id,t);});
    S.cached=true;['tasks','projects','meta'].forEach(refresh);
  }catch(e){}
};

/* ---------- live data ---------- */
var openT=new Map();
function sub(col,key,build,take){
  var q=db.collection(col);if(build)q=build(q);
  q.onSnapshot(function(sn){
    var m=new Map();sn.docs.forEach(function(d){m.set(d.id,Object.assign(NU.clone(d.data()||{}),{id:d.id}));});
    var fc=!!(sn.metadata&&sn.metadata.fromCache);
    if(fc&&!m.size&&!S.loaded[key])return;
    var first=!S.loaded[key];S.loaded[key]=true;S.dbdown=false;take(m);
    if(first&&NU.onLoaded)NU.onLoaded(key);
    if(key==='tasks'||key==='projects'||key==='meta')snapSave();
  },function(e){S.dbdown=true;S.dberr=String(e&&e.code||'');NU.changed();});
}
function mixTasks(){
  S.cached=false;var m=new Map();closed.forEach(function(d,id){m.set(id,d);});openT.forEach(function(d,id){m.set(id,d);});
  m.forEach(function(d,id){known['tasks/'+id]=d;});base.tasks=m;refresh('tasks');
}
/* Answers written before this version, or by the Mac runner, still come in as messages in the thread. */
NU.CUT='2026-12-21T21:00:00.000Z';
NU.connect=function(d){
  db=d;
  if(!d){S.demo=true;S.cached=false;dbGo();return;}
  sub('tasks','tasks',function(q){return q.where('state','==','open').limit(1000);},function(m){openT=new Map();m.forEach(function(t,id){if(t.state==='open')openT.set(id,t);});mixTasks();});
  sub('tasks','closed',function(q){return q.where('state','in',['done','dropped']).orderBy('doneAt','desc').limit(200);},function(m){closed=new Map();m.forEach(function(t,id){if(t.state&&t.state!=='open')closed.set(id,t);});mixTasks();});
  ['projects','meta'].forEach(function(c){sub(c,c,null,function(m){base[c]=m;refresh(c);if(c==='meta'&&NU.onMeta)NU.onMeta();});});
  sub('suggestions','suggestions',function(q){return q.where('state','==','pending').limit(200);},function(m){base.suggestions=m;refresh('suggestions');});
  sub('meetings','meetings',function(q){return q.orderBy('at','desc').limit(120);},function(m){base.meetings=m;refresh('meetings');});
  sub('captures','captures',function(q){return q.orderBy('at','desc').limit(120);},function(m){base.captures=m;refresh('captures');if(NU.onCaptures)NU.onCaptures();});
  var cut=NU.iso(Date.now()-14*864e5);if(cut<NU.CUT)cut=NU.CUT;
  sub('thread','recent',function(q){return q.where('t','>=',cut).orderBy('t','desc').limit(150);},function(m){base.recent=m;refresh('recent');});
  adopt();dbGo();
};
NU.db=function(){return db;};
/* One task's history, only while it is open on the screen. */
var thUn=null,thFor=null;
NU.watchThread=function(id){
  if(thFor===id)return;thFor=id;if(thUn){try{thUn();}catch(e){}thUn=null;}
  if(!id||!db)return;
  thUn=db.collection('thread').where('task','==',id).limit(200).onSnapshot(function(sn){
    S.thread[id]=sn.docs.map(function(d){return Object.assign(NU.clone(d.data()||{}),{id:d.id});}).sort(function(a,b){return String(a.t).localeCompare(String(b.t));});NU.changed();
  },function(){});
};
NU.addThread=function(id,o){
  var m=Object.assign({task:id,t:NU.iso(),by:'me',kind:'say',text:'',via:'app14'},o),mid='h'+NU.uid();
  if(S.thread[id])S.thread[id]=S.thread[id].concat([Object.assign({id:mid},m)]);
  return NU.write('set','thread/'+mid,m);
};
base.thread=new Map();docs.thread=new Map();

/* ---------- toast ---------- */
var tT=null;
NU.toast=function(msg,o){clearTimeout(tT);S.toast=msg?Object.assign({msg:msg,k:Date.now()},o||{}):null;NU.changed();if(msg)tT=setTimeout(function(){S.toast=null;NU.changed();},(o&&o.ms)||(o&&o.label?7000:4200));};

/* ---------- tasks ---------- */
NU.isOpen=function(t){return t.state==='open'&&t.type!=='idea';};
/* Out of sight while someone else has it. It is back when its day comes, when the user stars it, or when Claude has a next step for it. */
NU.waiting=function(t){
  if(!t.waitingOn||t.today||(NU.isDate(t.followUp)&&t.followUp<=NU.today()))return false;
  return !(t.move&&t.move.state==='ready'&&String(t.move.at||'')>String(t.waitSince||''));
};
/* A date the user gave. The old Later field counts too. */
NU.dateOf=function(t){return NU.isDate(t.due)?t.due:(NU.isDate(t.snoozeUntil)?t.snoozeUntil:'');};
function rk(t){return +t.rank||new Date(t.createdAt||0).getTime()||0;}
NU.newest=function(a,b){return rk(b)-rk(a)||String(b.createdAt||'').localeCompare(String(a.createdAt||''));};
NU.byToday=function(a,b){return (+a.todayRank||rk(a))-(+b.todayRank||rk(b));};
NU.rk=rk;
NU.sections=function(list){
  var td=NU.today(),o={today:[],todo:[],coming:[],waiting:[]};
  (list||NU.all('tasks').filter(NU.isOpen)).forEach(function(t){
    var d=NU.dateOf(t);
    if(t.today||(d&&d<=td&&!t.waitingOn))o.today.push(t);
    else if(NU.waiting(t))o.waiting.push(t);
    else if(d&&d>td)o.coming.push(t);
    else o.todo.push(t);
  });
  o.today.sort(NU.byToday);o.todo.sort(NU.newest);
  o.coming.sort(function(a,b){return NU.dateOf(a).localeCompare(NU.dateOf(b));});
  o.waiting.sort(function(a,b){return String(a.followUp||'9').localeCompare(String(b.followUp||'9'));});
  return o;
};
NU.lists=function(){return NU.all('projects').filter(function(p){return !p.archived;}).sort(function(a,b){return (a.order||0)-(b.order||0);});};
NU.count=function(pid){return NU.all('tasks').filter(function(t){return NU.isOpen(t)&&t.project===pid;}).length;};
NU.newTask=function(o){
  var id=(o&&o.id)||'t'+NU.uid(),now=NU.iso();
  var t=Object.assign({title:'',type:'todo',state:'open',today:false,high:false,project:null,when:null,due:null,why:'',words:'',waitingOn:'',rank:Date.now(),createdAt:now,updatedAt:now,instructions:[],claude:{status:'none'},steps:[],notes:'',move:null},o||{});delete t.id;
  NU.set('tasks',id,t);return id;
};
NU.steps=function(t){return (t&&Array.isArray(t.steps)?t.steps:[]);};
NU.stepLine=function(t){var a=NU.steps(t).filter(function(s){return !s.h;});if(!a.length)return '';return a.filter(function(s){return s.done;}).length+'/'+a.length;};
/* Lines typed or pasted at once become steps. A line that ends with a colon is a heading. */
NU.parseSteps=function(txt){
  return String(txt||'').split(/\n+/).map(function(l){return l.replace(/^\s*(?:[-*•◦]|\d+[.)]|\[[ xX]?\])\s*/,'').trim();}).filter(Boolean).slice(0,80).map(function(l){var h=/^.{2,60}:$/.test(l);return {id:'s'+NU.uid(),text:h?l.slice(0,-1):l.slice(0,300),done:false,h:h||undefined};});
};
NU.star=function(id,on){var t=NU.T(id);if(!t)return;on=on==null?!t.today:on;NU.upT(id,on?{today:true,todayAt:NU.today(),todayRank:Date.now()}:{today:false,todayAt:null});};
NU.finish=function(id){
  var t=NU.T(id);if(!t)return;var was=NU.clone({state:t.state,today:!!t.today,waitingOn:t.waitingOn||'',followUp:t.followUp||null});
  NU.upT(id,{state:'done',doneAt:NU.iso()});NU.addThread(id,{by:'app',kind:'log',text:'Ticked done.'});
  NU.toast('Done: '+NU.short(t.title,60),{label:'Undo',fn:function(){NU.upT(id,Object.assign({doneAt:null},was));}});
};
NU.dropTask=function(id){var t=NU.T(id);if(!t)return;NU.upT(id,{state:'dropped',doneAt:NU.iso()});NU.toast('Removed: '+NU.short(t.title,60),{label:'Undo',fn:function(){NU.upT(id,{state:'open',doneAt:null});}});};
NU.slug=function(name){var s=String(name).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||('p'+NU.uid()),b=s,i=2;while(NU.P(s))s=b+'-'+(i++);return s;};
NU.newList=function(name,o){var id=NU.slug(name);NU.set('projects',id,Object.assign({name:String(name).trim().slice(0,60),kind:'work',icon:'',starred:false,order:Date.now(),status:null,line:'',next:'',notes:[],look:'list',dates:[],createdAt:NU.iso()},o||{}));return id;};
NU.matchList=function(name){
  name=String(name||'').trim().toLowerCase();if(!name)return null;var l=NU.lists(),i,n;
  for(i=0;i<l.length;i++)if(l[i].id===name||l[i].name.toLowerCase()===name)return l[i].id;
  for(i=0;i<l.length;i++){n=l[i].name.toLowerCase();if(n.length>3&&(n.indexOf(name)>=0||name.indexOf(n)>=0))return l[i].id;}
  return null;
};

/* ---------- the one next move on a task ---------- */
NU.KINDS=['message','invite','event','done','ask','read','steps','link','wait','change'];
var str=function(v,n){return NU.clean(v).slice(0,n||200);};
/* A move is always written whole, with every part named, so nothing of an older move can stay behind in the database. */
NU.normMove=function(m){
  if(!m||NU.KINDS.indexOf(m.kind)<0)return null;
  var o={id:m.id||'m'+NU.uid(),kind:m.kind,say:str(m.say,160),from:(Array.isArray(m.from)?m.from:[]).map(function(x){return str(x,80);}).filter(Boolean).slice(0,4),at:m.at||NU.iso(),by:m.by||'page',state:m.state||'ready',msg:null,inv:null,ev:null,ask:null,doc:null,steps:null,go:null,link:null,wait:null,patch:null};
  var x;
  if(m.kind==='message'){x=m.msg||{};o.msg={ch:/^(email|teams|whatsapp|linkedin)$/.test(x.ch)?x.ch:'email',to:str(x.to,120),addr:NU.emails(x.addr).join(', '),cc:NU.emails(x.cc).join(', '),phone:String(x.phone||'').replace(/[^\d]/g,''),link:NU.url(x.link),subject:str(x.subject,250),body:NU.text(x.body).slice(0,8000),was:x.was?NU.text(x.was).slice(0,8000):'',reply:String(x.reply||''),all:x.all!==false,who:Array.isArray(x.who)?x.who.slice(0,30):[],draftId:String(x.draftId||''),chatId:String(x.chatId||''),then:x.then==='wait'?'wait':'done',days:+x.days||3};if(!o.msg.body)return null;}
  if(m.kind==='invite'){x=m.inv||{};if(!x.id)return null;o.inv={id:String(x.id),title:str(x.title,160),start:String(x.start||''),end:String(x.end||''),who:str(x.who,200),link:NU.url(x.link)};}
  if(m.kind==='event'){x=m.ev||{};if(!x.title||!x.start)return null;o.ev={title:str(x.title,160),start:String(x.start).slice(0,16),end:String(x.end||'').slice(0,16),tz:/^[A-Za-z]+\/[A-Za-z_\/+-]+$/.test(x.tz||'')?x.tz:'',with:NU.emails(x.with),names:str(x.names,200),body:NU.text(x.body).slice(0,2000),online:x.online!==false};}
  if(m.kind==='ask'){x=m.ask||{};o.ask={q:str(x.q||m.say,260),opts:(Array.isArray(x.opts)?x.opts:[]).map(function(s){return str(s,60);}).filter(Boolean).slice(0,4)};if(!o.ask.q)return null;}
  if(m.kind==='read'){x=m.doc||{};o.doc={title:str(x.title||m.say,120),text:NU.text(x.text).slice(0,24000),links:(Array.isArray(x.links)?x.links:[]).map(function(l){return {t:str(l&&(l.t||l.title),100),u:NU.url(l&&(l.u||l.url))};}).filter(function(l){return l.u;}).slice(0,12)};if(!o.doc.text)return null;}
  if(m.kind==='steps'){o.steps=(Array.isArray(m.steps)?m.steps:[]).map(function(s){return str(typeof s==='string'?s:s&&s.text,200);}).filter(Boolean).slice(0,20);if(!o.steps.length)return null;}
  if(m.kind==='link'){x=m.link||{};o.link={u:NU.url(x.u||x.url),t:str(x.t||'Open',40)};if(!o.link.u)return null;}
  if(m.kind==='wait'){x=m.wait||{};o.wait={who:str(x.who,80),addr:NU.emails(x.addr).join(', '),until:NU.isDate(x.until)?x.until:NU.workday(3),since:String(x.since||NU.iso())};if(!o.wait.who)return null;}
  if(m.kind==='change'){x=m.patch||{};o.patch={title:x.title?str(x.title,200):null,due:NU.isDate(x.due)?x.due:null,project:x.project?(NU.P(x.project)?x.project:NU.matchList(x.project)):null,waitingOn:x.waitingOn?str(x.waitingOn,80):null};if(!o.patch.title&&!o.patch.due&&!o.patch.project&&!o.patch.waitingOn)return null;}
  if(!o.say)o.say=o.ask?o.ask.q:o.doc?o.doc.title:o.msg?'Message to '+(o.msg.to||'send'):o.inv?o.inv.title:'';
  return o;
};
/* A message in the old thread, turned into a move. */
function legacy(d){
  var f=(d.files||[]).filter(function(x){return x&&x.text;})[0],first=String(d.text||'').split(/\n/).map(function(l){return l.replace(/^[-*]\s*/,'').trim();}).filter(Boolean)[0]||'',m=null,s=d.send;
  if(s&&s.state==='ready')m={kind:'message',say:first||'Message to '+(s.to||'send'),msg:{ch:s.ch,to:s.to,addr:s.addr,cc:s.cc,subject:s.subject,body:s.body,link:s.link,draftId:s.draftStale?'':s.draftId,chatId:s.chatId}};
  else if(d.kind==='ask')m={kind:'ask',say:first,ask:{q:first,opts:d.options}};
  else if(d.kind==='propose'&&(d.state||'pending')==='pending')m={kind:'go',say:first,go:{brief:d.prompt||d.text}};
  else if(d.kind==='propose')return null;
  else if(f)m={kind:'read',say:first||f.name,doc:{title:String(f.name||'').replace(/\.(md|txt)$/i,'').replace(/[_-]+/g,' '),text:(d.text?String(d.text)+'\n\n':'')+f.text}};
  else if(d.res==='blocked')return null;
  else if(d.text)m={kind:'read',say:first,doc:{title:'What Claude found',text:d.text}};
  if(!m)return null;m.id='old-'+d.id;m.at=d.t;m.by=d.via||'chat';return NU.normMove(m);
}
var legC={k:null,m:{}};
NU.legacyFor=function(id){
  var src=docs.recent;if(legC.k!==src){legC={k:src,m:{}};src.forEach(function(d){if(d.by!=='claude'||!d.task||d.kind==='move'||(d.via==='night'&&!(d.send&&d.send.state==='ready')&&!(d.files||[]).length&&d.kind!=='ask'))return;var c=legC.m[d.task];if(!c||String(d.t)>String(c.t))legC.m[d.task]=d;});}
  return legC.m[id]||null;
};
/* Work Claude has in hand for the user outside this page: queued for the Mac, or running there. */
NU.away=function(t){var c=t.claude||{};if(!(c.full&&c.auto===false&&(c.status==='queued'||c.status==='working')))return null;return {since:c.toldAt||c.at||'',status:c.status};};
/* Whoever wrote a move, page, night or chat: it is made whole before the screen uses it. */
var seenM=new WeakMap();
function whole(m){var x=seenM.get(m);if(x===undefined){try{x=NU.normMove(m);}catch(e){x=null;}seenM.set(m,x);}return x;}
/* A move with a time in it is gone when that time is. */
NU.past=function(m){var e=m.kind==='invite'?(m.inv.end||m.inv.start):m.kind==='event'?NU.evAt(m.ev,'start'):'';if(!e)return false;var d=new Date(e);return !isNaN(d)&&d.getTime()<Date.now();};
/* A meeting to be made is written in the zone it was planned in. This is the real moment. */
NU.evAt=function(v,k){var s=v[k];if(!s)return null;return v.tz&&NU.moment?NU.moment({dateTime:s+':00',ianaTimeZone:v.tz}):new Date(s);};
/* The clock on a move, when it runs out within two days. */
NU.soon=function(m){var e=m&&m.state==='ready'&&m.kind==='invite'?m.inv.start:'';if(!e)return '';var h=(new Date(e).getTime()-Date.now())/36e5;return h>0&&h<48?e:'';};
NU.move=function(t){
  if(!t||t.state!=='open')return null;
  var m=t.move&&t.move.state==='ready'?whole(t.move):null;if(m&&NU.past(m))m=null;var at=(t.move&&t.move.at)||t.moveAt||'',l=NU.legacyFor(t.id);
  /* What the night run of before still writes never pushes a ready step aside. What the user asked the user's Mac for does. */
  if(l&&!(m&&l.via==='night')&&String(l.t)>String(at)&&String(l.t)>NU.CUT&&t.moveNo!=='old-'+l.id){var x=legacy(l);if(x)return x;}
  if(m)return m;
  if(t.waitingOn&&NU.isDate(t.followUp)&&t.followUp<=NU.today())return {id:'back-'+t.followUp,kind:'back',say:t.answered?t.answered:'Nothing from '+t.waitingOn+(t.waitSince?' since '+NU.fmtDay(t.waitSince):'')+'.',from:[],at:t.waitSince||'',by:'app',state:'ready',answered:!!t.answered};
  return null;
};
NU.noMove=function(id,m,why){
  var t=NU.T(id)||{},part={moveAt:NU.iso(),moveNo:m.id},was={moveAt:m.id.indexOf('old-')===0?'':m.at,moveNo:null,noTo:t.noTo||[],followUp:t.followUp||null,answered:t.answered||null};
  if(t.move){part.move={state:why||'no'};was.move={state:t.move.state};}
  if(m.kind==='back'){part.followUp=NU.workday(3);part.answered=null;}
  /* What the user turned down, so Claude does not bring it again. */
  else part.noTo=(t.noTo||[]).concat([NU.fmtDay(NU.iso())+': '+NU.short(m.say,120)]).slice(-4);
  NU.toast(m.kind==='back'?'Back '+NU.fmtD(part.followUp)+'.':'Put away.',{label:'Undo',fn:function(){NU.upT(id,was);}});
  return NU.upT(id,part);
};
/* Open tasks Claude has not looked at yet, or not for five days. One tap on the list sends it there. */
NU.unlooked=function(){
  var s=NU.sections(),old=NU.iso(Date.now()-5*864e5);
  return s.today.concat(s.todo,s.coming).filter(function(t){
    if(t.noClaude||S.busy[t.id]||S.live[t.id]||NU.away(t))return false;
    var m=NU.move(t),at=String((m&&m.at)||t.moveAt||'');return m?m.kind!=='back'&&at<old:at<old;
  });
};
/* What is one tap away, in the order it stands on the list. */
NU.ready=function(){var s=NU.sections(),a=s.today.concat(s.todo,s.coming).filter(function(t){var m=NU.move(t);return m&&!S.busy[t.id];}),k=function(t){return NU.soon(NU.move(t));};return a.filter(k).sort(function(x,y){return k(x).localeCompare(k(y));}).concat(a.filter(function(t){return !k(t);}));};

/* ---------- suggestions: one place, newest first, old ones fold away by themselves ---------- */
NU.FRESH=12;
NU.sugs=function(){
  var out=[];
  NU.all('suggestions').forEach(function(s){
    if(s.state!=='pending')return;
    if(s.kind==='today'){var t=NU.T(s.taskId);if(!t||!NU.isOpen(t)||t.today)return;out.push({k:'s:'+s.id,at:s.createdAt,kind:'today',title:'Put on today: '+t.title,why:s.why,s:s});return;}
    out.push({k:'s:'+s.id,at:s.createdAt,kind:s.kind,title:s.title,why:s.why,project:s.project,s:s});
  });
  NU.all('meetings').forEach(function(m){
    if(m.hidden||m.private)return;
    (m.recs||[]).forEach(function(r){
      if(!r||r.state!=='pending')return;
      var t=r.taskId?NU.T(r.taskId):null,title=r.title;
      if(r.kind==='update'){if(!t||!NU.isOpen(t))return;title='Change "'+NU.short(t.title,60)+'": '+(r.change||'');}
      if(r.kind==='done'){if(!t||!NU.isOpen(t))return;title='Tick off "'+NU.short(t.title,70)+'"';}
      if(r.kind==='date'&&r.date)title='Calendar: '+r.date.title+(r.date.from?', '+NU.fmtRange(r.date.from,r.date.to):'');
      if(!title)return;
      out.push({k:'r:'+m.id+':'+r.id,at:m.at,kind:r.kind||'task',title:title,why:r.why||'',quote:r.quote,project:r.project,m:m,r:r});
    });
  });
  NU.lists().forEach(function(p){var n=NU.nextOf(p);if(n&&NU.days(p.lineAt)<=6)out.push({k:'n:'+p.id,at:p.lineAt,kind:'next',title:n.replace(/\.$/,''),why:'',project:p.id,p:p});});
  return out.sort(function(a,b){return String(b.at||'').localeCompare(String(a.at||''));});
};
function words(s){return String(s||'').toLowerCase().split(/[^a-z0-9åäö]+/).filter(function(x,i,a){return x.length>3&&!/^(with|from|that|this|your|about|have|into|their|them|when|what)$/.test(x)&&a.indexOf(x)===i;});}
/* The next step Claude reads on a list, unless the user said no or a task there already says the same. */
NU.nextOf=function(p){
  var x=String((p&&p.next)||'');if(!x||p.nextNo===p.next||!p.lineAt)return '';
  var w=words(x);return NU.all('tasks').some(function(t){if(t.project!==p.id||!NU.isOpen(t))return false;var o=words(t.title+' '+((t.move||{}).say||'')+' '+(t.waitingOn||''));return w.filter(function(q){return o.indexOf(q)>=0;}).length>=2;})?'':x;
};
NU.freshSugs=function(){return NU.sugs().filter(function(x){return NU.days(x.at)<=NU.FRESH;});};
/* The number in the menu: only what came in since the user last looked there. */
NU.newSugs=function(){var a=NU.get('meta','app'),t=String((a&&a.sugSeenAt)||'');return NU.freshSugs().filter(function(x){return String(x.at||'')>t;}).length;};
function recSet(x,state){var recs=NU.clone(x.m.recs||[]);recs.forEach(function(r){if(r.id===x.r.id){r.state=state;r.answeredAt=NU.iso();}});return NU.upd('meetings',x.m.id,{recs:recs,updatedAt:NU.iso()});}
NU.sugNo=function(x,quiet){
  if(x.p)NU.upd('projects',x.p.id,{nextNo:x.p.next});else if(x.s)NU.upd('suggestions',x.s.id,{state:'no',answeredAt:NU.iso()});else recSet(x,'no');
  if(!quiet)NU.toast('Gone.',{label:'Undo',fn:function(){if(x.p)NU.upd('projects',x.p.id,{nextNo:null});else if(x.s)NU.upd('suggestions',x.s.id,{state:'pending',answeredAt:null});else recSet(x,'pending');}});
};
/* A task that comes from a suggestion gets its next step like any other new one. */
NU.prepNew=function(id){var t=NU.T(id);if(t&&!t.move&&S.prep&&NU.hasClaude&&NU.hasClaude())NU.solve(id,'',{auto:true});};
NU.sugYes=function(x){
  var id=null,pid=x.project&&NU.P(x.project)?x.project:null;
  if(x.p){id=NU.newTask({title:x.title,project:pid,source:{kind:'suggestion',list:x.p.id}});NU.upd('projects',x.p.id,{nextNo:x.p.next});}
  else if(x.s){
    var s=x.s;
    if(s.kind==='today')NU.star(s.taskId,true);
    else if(s.kind==='project'){var nid=NU.newList(s.title,{kind:s.projectKind||'work',look:s.look==='calendar'?'calendar':'list',dates:s.dates||[]});(s.taskIds||[]).forEach(function(t){if(NU.T(t))NU.upT(t,{project:nid});});(s.tasks||[]).forEach(function(t,i){NU.newTask({title:t,project:nid,rank:Date.now()-i,source:{kind:'suggestion',suggestion:s.id}});});NU.toast('List added: '+s.title,{label:'Open',fn:function(){NU.go('p',nid);}});}
    else id=NU.newTask({title:x.title,project:pid,why:s.why||'',move:s.move?NU.normMove(s.move):null,source:{kind:'suggestion',suggestion:s.id}});
    NU.upd('suggestions',s.id,{state:'yes',answeredAt:NU.iso(),task:id||null});
  }else{
    var r=x.r,m=x.m;
    if(r.kind==='update')NU.upT(r.taskId,Object.assign({},(function(p){var o={};['title','when','due','waitingOn'].forEach(function(k){if(p&&p[k]!=null)o[k]=p[k];});return o;})(r.patch)));
    else if(r.kind==='done')NU.finish(r.taskId);
    else if(r.kind==='date'&&r.date&&NU.P(r.project)){var ds=NU.clone(NU.P(r.project).dates||[]);ds.push(Object.assign({id:'d'+NU.uid(),t:NU.iso(),state:'fixed',when:''},r.date));NU.upd('projects',r.project,{dates:ds,look:'calendar'});}
    else id=NU.newTask({title:x.title,project:pid,why:r.why||'',words:r.quote||'',waitingOn:r.waitingOn||'',due:NU.isDate(r.when)?r.when:null,when:r.when||null,source:{kind:'meeting',meeting:m.id,rec:r.id}});
    recSet(x,'yes');
  }
  if(id){NU.toast('Added to your list.',{label:'Open',fn:function(){NU.open(id);}});NU.prepNew(id);}
  return id;
};
})();
