/* NEXT Up, version 14. Taking a move. Nothing here runs without the user's tap, and a message the user sends can be stopped for five seconds. */
(function(){
'use strict';
var NU=window.NU,S=NU.S,M365=NU.M365;
S.out={};S.err={};S.errFor={};S.asked={};S.ans={};
/* What went wrong and the answer the user gave belong to one step. When another step has taken its place, they do not count for that one. */
NU.errOf=function(id,m){return S.err[id]&&(!m||!S.errFor[id]||S.errFor[id]===m.id)?S.err[id]:'';};
NU.ansOf=function(id,m){var a=S.ans[id];return a&&m&&a.m===m.id?a.a:'';};
/* Is the step that went out still the one on the task? What came after it stays. */
function still(id,m){var c=NU.move(NU.T(id));return !c||c.id===m.id;}
/* The step is settled already: taken or turned down on another device, or sent from there. */
function gone(id,mid){
  var t=NU.T(id),v=t&&t.move;if(!mid||!v)return false;if(mid.indexOf('old-')===0)return t.moveNo===mid;
  return (v.id||'m-'+v.kind+'-'+(v.at||''))===mid?v.state!=='ready':v.kind==='done'&&v.by==='app';
  }
/* A send that has left and has no answer yet is noted in this browser. When the page is loaded again in that moment, the task says so. */
var GO='nu15.going';
function going(){try{return JSON.parse(NU.ls(GO)||'{}')||{};}catch(e){return {};}}
function mark(id,mid,cal,l){var g=going();if(mid)g[id]={m:mid,t:Date.now(),c:cal?1:0,l:l?1:0};else if(g[id])delete g[id];else return;NU.ls(GO,Object.keys(g).length?JSON.stringify(g):null);}
function outDone(id){delete S.out[id];mark(id);}
(function(){var g=going();Object.keys(g).forEach(function(id){var x=g[id];if(!x||!x.m||Date.now()-x.t>2*864e5){mark(id);return;}S.err[id]=x.l?'Not sent. The page was closed while it was being checked.':'This may have gone out already. Look in '+(x.c?'your calendar before you try again.':'Sent before you send again.');S.errFor[id]=x.m;});})();
NU.askedFor=function(id,m){return !!S.asked[id]&&!!m&&S.asked[id]===m.id;};
NU.CH={email:'Email',teams:'Teams',whatsapp:'WhatsApp',linkedin:'LinkedIn'};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function html(b){return String(b||'').replace(/\r/g,'').split(/\n{2,}/).map(function(p){return p.trim();}).filter(Boolean).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>';}).join('')||'<p></p>';}
NU.msgHtml=html;
/* Who a reply goes to: everyone in the thread, or only the one the user picked. */
NU.replyList=function(x){var w=x.who||[];if(x.all!==false||w.length<2)return w;var o=w.filter(function(q){return x.toA&&q.a===x.toA;})[0]||w.filter(function(q){return q.n===x.to;})[0]||w[0];return [{n:o.n,a:o.a}];};
/* Everybody a message goes to, with name and address. */
NU.goesTo=function(x){
  var a=NU.emails(x.addr),L=x.reply?NU.replyList(x).map(function(q){return Object.assign({},q);}):!NU.inApp(x)?[]:a.map(function(e){return {n:a.length===1&&x.to?x.to:NU.nameOf(e)||e,a:e,t:x.to};}).concat(x.ch==='email'?NU.emails(x.cc).map(function(e){return {n:NU.nameOf(e)||e,a:e,c:1};}):[]);
  return odd(L);
};
/* Who an invitation goes to. Names come from the user's People notes, and what Claude calls them only when it is one person. */
NU.guests=function(v){return odd(v.with.map(function(e){return {n:NU.nameOf(e)||(v.with.length===1&&v.names)||'',a:e,t:v.names};}));};
/* A strange address that the user has confirmed and sent to is not asked about again in this browser. */
var OKP='nu15.addr';
function okPairs(){try{var a=JSON.parse(NU.ls(OKP)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function okPair(L){var a=okPairs(),n=a.length;L.forEach(function(q){var k=q.u+'>'+q.a;if(q.u&&a.indexOf(k)<0)a.push(k);});if(a.length>n)NU.ls(OKP,JSON.stringify(a.slice(-200)));}
/* u: the address the user knows for that name, when this is another one. s: the address has to be seen, because the name does not say it. */
function odd(L){
  var all=L.map(function(q){return q.a;});
  L.forEach(function(q){var own=NU.nameOf(q.a),k=NU.nkey(q.n).split(' '),b=NU.nkey(q.a.split('@')[0]).replace(/ /g,'');q.u=NU.usual(q.n,q.a,all)||(q.t?NU.usual(q.t,q.a,all):'');if(q.u&&okPairs().indexOf(q.u+'>'+q.a)>=0)q.u='';q.s=q.n!==q.a&&(NU.outside(q.a)||!(own?NU.alike(own,q.n):k.some(function(w){return w.length>1&&b.indexOf(w)>=0;})));});
  return L;
  }
NU.oddName=function(q){return q.n&&NU.nkey(q.n)&&q.n!==q.a?q.n:NU.nameOf(q.u)||q.t;};
function oddSay(L){var o=L.filter(function(q){return q.u;});return o.length?NU.oddName(o[0])+' usually writes from '+o[0].u+'. This goes to '+o[0].a+'. If that is right, press once more.':'';}
NU.toLine=function(x){
  var w=x.reply?NU.replyList(x):[];if(w.length)return w.slice(0,3).map(function(p){return p.n;}).join(', ')+(w.length>3?' and '+(w.length-3)+' more':'');
  return x.to||x.addr||'';
};
/* Who gets a copy, by the name before the @. */
NU.ccLine=function(x){var a=x.reply||x.ch!=='email'?[]:NU.emails(x.cc).map(function(e){return e.split('@')[0];});return a.length?', cc '+a.slice(0,2).join(', ')+(a.length>2?' +'+(a.length-2):''):'';};
function firsts(n){var a=String(n||'').split(/\s*(?:,|&|\band\b)\s*/).map(function(q){return q.trim().split(/\s+/)[0];}).filter(Boolean);return a.length>2?a[0]+' and the others have':a.length>1?a.join(' and ')+' have':(a[0]||'')+' has';}
/* What stands between this message and the user's tap, in words. Empty when it can go. */
NU.sendGap=function(x){
  if(!String(x.body||'').trim())return 'The message is empty.';
  if(x.ch==='email'){if(!x.reply&&!NU.emails(x.addr).length)return 'Add an email address first.';if(!x.reply&&!String(x.subject||'').trim())return 'Add a subject first.';}
  if(x.ch==='teams'){var n=NU.emails(x.addr).length;if(n!==1&&x.chatId)return 'This is for a group chat. Copy it and send it in Teams.';if(!n)return 'Add their Teams address first.';if(n>1)return 'A Teams message goes to one person. Leave one address.';}
  return '';
};
NU.inApp=function(x){return x.ch==='email'||x.ch==='teams';};
/* WhatsApp and LinkedIn open with the words ready. The user presses send there. */
NU.outUrl=function(x){
  var b=String(x.body||''),big=encodeURIComponent(b).length>1800;
  if(x.ch==='whatsapp')return x.link||'https://wa.me/'+(x.phone||'')+(big?'':'?text='+encodeURIComponent(b));
  if(x.ch==='linkedin')return x.link||'https://www.linkedin.com/messaging/';
  if(x.ch==='teams'){var u=NU.emails(x.addr);return u.length?'https://teams.microsoft.com/l/chat/0/0?users='+u.map(encodeURIComponent).join(',')+(big?'':'&message='+encodeURIComponent(b)):'https://teams.microsoft.com/';}
  return 'https://outlook.office.com/mail/deeplink/compose?to='+encodeURIComponent(x.addr||'')+(x.subject?'&subject='+encodeURIComponent(x.subject):'')+(big?'':'&body='+encodeURIComponent(b));
};
function findId(r){
  var a=NU.items(r),i,k;for(i=0;i<a.length;i++){var o=a[i].message||a[i].draft||a[i];for(k of ['id','messageId','draftId','immutableId'])if(typeof o[k]==='string'&&o[k].length>20)return o[k];}
  var t=((r&&r.content)||[]).map(function(b){return b.text||'';}).join('\n')||(typeof (r&&r.payload)==='string'?r.payload:''),m=t.match(/(?:^|\n)\s*(?:draft |message )?id:\s*([A-Za-z0-9+/=_-]{20,})/i)||t.match(/"(?:id|messageId|draftId)"\s*:\s*"([A-Za-z0-9+/=_-]{20,})"/)||t.match(/mail:\/\/\/messages\/([A-Za-z0-9+/=_%-]{20,})/)||t.match(/\b(AA[A-Za-z0-9+/=_-]{60,})/);
  return m?decodeURIComponent(m[1]):'';
  }
function findChat(r){var t=JSON.stringify(r||'')||'',m=t.match(/19:[A-Za-z0-9_\-.:@]+?(?:@unq\.gbl\.spaces|@thread\.v2|@thread\.tacv2)/);return m?m[0]:'';}
async function deliver(id,x){
  var h=html(x.body),to=NU.emails(x.addr),cc=NU.emails(x.cc);
  if(x.ch==='teams'){
    /* Always the person on the screen, never a chat that was noted earlier. */
    var chat=findChat(await NU.call(M365,'teams_create_chat',{members:[to[0]],chatType:'oneOnOne'}));if(!chat)throw {code:'no_chat',message:'Teams did not give back the chat.'};
    await NU.call(M365,'teams_send_chat_message',{chatId:chat,body:h,bodyType:'html'});return;
  }
  var d=x.draftId;
  if(!d&&x.reply){
    d=findId(await NU.call(M365,x.all===false?'outlook_create_reply_draft':'outlook_create_reply_all_draft',{messageId:x.reply,body:h,bodyType:'html'}));
    if(!d)throw {code:'no_draft',message:'The draft is in Outlook, but it did not say which one. Send it from there.'};
    /* It goes to the people the user saw on the screen, and to nobody else. */
    var w=NU.replyList(x),g={messageId:d,to:w.filter(function(q){return !q.c;}).map(function(q){return q.a;}),cc:w.filter(function(q){return q.c;}).map(function(q){return q.a;})};
    if(!g.to.length){g.to=g.cc;g.cc=[];}
    if(!g.to.length)throw {code:'no_draft',message:'Nobody to send this to. The draft is in Outlook.'};
    await NU.call(M365,'outlook_update_draft',g);
    NU.upT(id,{move:{msg:{draftId:d}}});okd[id]=d;
  }else if(d){
    /* A draft from before goes with the people, the subject and the text that stand on the screen. */
    if(okd[id]!==d)throw {code:'no_draft',message:'The draft is in Outlook. Send it from there.'};
    if(!x.reply){var L=NU.goesTo(x),q=function(c){return L.filter(function(p){return !!p.c===c;}).map(function(p){return p.a;});};await NU.call(M365,'outlook_update_draft',{messageId:d,to:q(false),cc:q(true),bcc:[],subject:x.subject,body:h,bodyType:'html'});}
  }
  if(d){
    try{await NU.call(M365,'outlook_send_draft',{messageId:d});return;}
    catch(e){if(x.reply||!e||e.code!=='tool_error'||!to.length||!x.subject)throw e;}
  }
  var i={to:to,subject:x.subject,body:h,bodyType:'html'};if(cc.length)i.cc=cc;
  await NU.call(M365,'outlook_send_mail',i);
  }
function why(e,cal){
  var c=(e&&e.code)||'';
  if(NU.HARD[c])return NU.connSay(M365,c);
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return 'You are offline. Send it when you are back.';
  if(c==='no_chat'||c==='no_draft')return e.message;
  if(c==='tool_error')return 'Outlook said no: '+NU.short(String(e.message||''),140);
  return 'No clear answer from Microsoft 365. Look in '+(cal?'your calendar before you try again.':'Sent before you send again.');
  }
function sentAfter(id,m,x){
  okPair(NU.goesTo(x));
  var t=NU.T(id),n=NU.iso(),to=NU.toLine(x);if(!t)return;
  NU.addThread(id,{by:'me',kind:'sent',text:'Sent to '+to+' on '+NU.CH[x.ch]+'.',out:'sent',send:Object.assign({ch:x.ch,to:to,addr:x.addr,subject:x.subject,body:x.body,state:'sent',at:n,by:'me'},x.was&&x.was!==x.body&&NU.S.count!==false?{was:x.was}:{})});
  if(!still(id,m))NU.toast('Sent to '+NU.short(x.to||to,40)+'.');
  else if(x.then==='wait'){
    var back=NU.workday(Math.max(1,x.days||3));
    NU.upT(id,{move:{state:'taken'},moveAt:n,waitingOn:x.to||to,waitAddr:x.ch==='email'?((x.reply&&NU.replyList(x)[0]||{}).a||NU.emails(x.addr)[0]||''):'',waitSince:n,followUp:back,answered:null,today:false,todayAt:null});
    NU.toast('Sent. It comes back '+NU.fmtD(back)+' if '+firsts(x.to||to)+' not answered.',S.run?{}:{label:'Tick it off',ms:8000,fn:function(){NU.finish(id);}});
  }else{
    NU.upT(id,{moveAt:n,move:NU.normMove({kind:'done',say:'Sent to '+NU.short(x.to||to,40)+' at '+NU.fmtT(n)+'.',by:'app'})});
    NU.toast('Sent to '+NU.short(x.to||to,40)+'.',S.run?{}:{label:'Tick it off',ms:8000,fn:function(){NU.finish(id);}});
  }
  if(NU.next)NU.next(id);
  }
var timers={},okd={},okw={},sure={},dl={};
/* The draft in Outlook that has to go from there, because of its files. */
NU.draftAt=function(id,x){return x.draftId&&dl[id]&&dl[id].d===x.draftId?dl[id].u:'';};
/* A warning has to be on the screen for a moment before the next press counts, so a double click never answers it. */
var warned={};
function warn(id,w){S.err[id]=w;warned[id]=Date.now();NU.changed();}
function fresh(id){return !!S.err[id]&&Date.now()-(warned[id]||0)<1000;}
/* Who this page has read in the mail itself. What the night or the Mac wrote down is not enough. */
function whoKey(m,w){return m.id+'|'+w.map(function(q){return q.a;}).join();}
NU.sawWho=function(id,m){if(m.msg&&m.msg.reply)okw[id]=whoKey(m,m.msg.who);};
/* Change the message of a step, also of one in the old form that has to be written whole. */
function put(id,m,o){var t=NU.T(id),old=m.id.indexOf('old-')===0||!t.move||t.move.id!==m.id;if(old)NU.upT(id,{move:Object.assign(NU.clone(m),{msg:Object.assign(NU.clone(m.msg),o)}),moveAt:NU.iso()});else NU.upT(id,{move:{msg:o}});}
/* Only the words count: dashes, quotes, bullets and list numbers are written differently in a draft. */
function one(s){return String(s||'').replace(/(^|\n)\s*\d{1,2}[.)](?=\s)/g,'$1').toLowerCase().replace(/[^\p{L}\p{N}@%€$£]+/gu,' ').trim();}
function toRead(id,m,x){return x.reply&&(!x.who.length||okw[id]!==whoKey(m,x.who))||x.ch==='email'&&!!x.draftId&&okd[id]!==x.draftId;}
/* What is looked at before a message may leave. It says what is wrong, or nothing. */
async function look(id,m,x,alive){
  /* A reply: is everybody on it really in that mail, and under that name? */
  if(x.reply&&(!x.who.length||okw[id]!==whoKey(m,x.who))){
    var y=NU.clone(x),fine=x.who.length&&x.who.every(function(q){return !NU.outside(q.a)||NU.nameOf(q.a);});
    try{await NU.replyTo(y,{});}catch(e){if(NU.HARD[e&&e.code]||!fine)throw e;y=null;}
    if(!alive())return '';
    if(y&&!(x.who.length&&x.who.every(function(q){return y.who.some(function(z){return z.a===q.a&&(z.n===z.a||q.n===q.a||NU.alike(z.n,q.n));});}))){
      var off=x.who.filter(function(q){return !y.who.some(function(z){return z.a===q.a;});}).map(function(q){return NU.outside(q.a)?q.a:q.n||q.a;});
      put(id,m,{who:y.who,addr:y.addr,to:y.to,toA:y.toA,subject:y.subject,left:y.left||0,draftId:''});okw[id]=whoKey(m,y.who);return (off.length?NU.short(off.join(', '),80)+(off.length>1?' are not in that mail and were':' is not in that mail and was')+' taken off. ':'')+'It goes to '+NU.toLine(y)+'. Press send once more.';
  }
    okw[id]=whoKey(m,x.who);
  }
  /* A draft that this page did not make. Without anything else in it, it goes as the text the user sees here. Otherwise the user sends it from Outlook, where all of it can be seen. */
  if(x.ch==='email'&&x.draftId&&okd[id]!==x.draftId){
    var d=null;try{d=NU.items(await NU.call(M365,'read_resource',{uri:'mail:///messages/'+encodeURIComponent(x.draftId)}))[0];}catch(e){if(NU.HARD[e&&e.code])throw e;}
    if(!alive())return '';
    if(!d||d.isDraft===false){put(id,m,{draftId:''});return d?'This draft has been sent already. Press send only to send it again.':'The draft in Outlook could not be found. Look in Sent. Press send once more if it has not gone.';}
    var f=(d.attachments||[]).map(function(a){return a.name||'a file';}),n=f.length;
    if(n||d.hasAttachments||(!x.reply&&one(NU.plain(d.body&&d.body.content))!==one(x.body))){dl[id]={d:x.draftId,u:NU.url(d.webLink)||'https://outlook.office.com/mail/drafts'};return 'The draft in Outlook has '+(n===1?'the file '+NU.short(f[0],50)+' with it':n||d.hasAttachments?(n||'some')+' files with it':'more in it than this text')+'. Send it from there.';}
    if(x.reply)put(id,m,{draftId:''});else okd[id]=x.draftId;
  }
  /* A name the user knows, on an address the user does not. */
  var g=NU.goesTo(x),o=oddSay(g),k=whoKey(m,g);
  if(o&&sure[id]!==k){sure[id]=k;return o;}
  return '';
  }
function hold(id,words,go,mid,cal){
  if(S.out[id])return;delete S.err[id];
  var n=0,fire=function(){
    clearTimeout(timers[id]&&timers[id].t);if(!timers[id])return;
    /* On the picture from last time it waits for the live list, which may say that this has gone out from the phone. */
    if(!S.loaded.tasks&&!S.demo&&!S.dbdown&&!document.hidden){if(++n<20){timers[id].t=setTimeout(fire,500);return;}delete timers[id];delete S.out[id];S.err[id]='Not sent. The list did not load.';NU.changed();return;}
    delete timers[id];if(gone(id,mid)){delete S.out[id];NU.toast('This one is settled already. Nothing went out.',{ms:7000});return;}
    S.out[id]={at:Date.now(),live:true};mark(id,mid,cal);NU.changed();go();};
  S.out[id]={at:Date.now()};timers[id]={t:setTimeout(fire,document.hidden?0:5000),fire:fire};
  NU.toast(words,{label:'Undo',ms:5000,fn:function(){NU.unsend(id);}});
  }
NU.unsend=function(id,typed){var o=S.out[id];if(!timers[id]&&!(o&&o.look))return;if(timers[id])clearTimeout(timers[id].t);delete timers[id];delete S.out[id];if(o&&o.look)mark(id);NU.toast(typed?'Stopped, because you changed it. Send it again when it is right.':'Stopped. Nothing went out.');};
/* Leaving the page inside those five seconds sends it, as the user asked. */
document.addEventListener('visibilitychange',function(){if(document.hidden)Object.keys(timers).forEach(function(k){timers[k].fire();});});
var looked={};
NU.send=function(id){
  var t=NU.T(id),m=t&&NU.move(t);if(!m||m.kind!=='message'||S.out[id])return;
  var x=NU.clone(m.msg),gap=NU.sendGap(x);S.errFor[id]=m.id;if(gap){S.err[id]=gap;NU.changed();return;}
  if(gate(id,function(){NU.send(id);}))return;
  if(!looked[id]&&(toRead(id,m,x)||oddSay(NU.goesTo(x)))){
    var tk=S.out[id]={at:Date.now(),look:true};mark(id,m.id,false,true);NU.changed();
    var end=function(w){if(S.out[id]!==tk)return false;delete S.out[id];mark(id);if(w){warn(id,w);if(S.sel!==id)NU.toast('Not sent yet: '+NU.short(t.title,70),{label:'Open',ms:12000,fn:function(){NU.open(id);}});}return !w;};
    look(id,m,x,function(){return S.out[id]===tk;}).then(function(w){if(!end(w)||!still(id,m))return;looked[id]=1;try{NU.send(id);}finally{delete looked[id];}},function(e){end(NU.HARD[e&&e.code]?NU.connSay(M365,e.code):'The mail this answers could not be read. Open it in Outlook.');});
    return;
  }
  hold(id,'Sending to '+NU.short(NU.toLine(x),50)+NU.ccLine(x)+'.',function(){
    deliver(id,x).then(function(){outDone(id);sentAfter(id,m,x);if(NU.chime)NU.chime();},function(e){outDone(id);S.err[id]=why(e);NU.toast(S.err[id],{ms:8000});});
  },m.id);
};
/* WhatsApp and LinkedIn: the link opened, now the user says whether it went. */
NU.opened=function(id){var m=NU.move(NU.T(id));if(m)S.asked[id]=m.id;NU.changed();};
NU.wentOut=function(id){var t=NU.T(id),m=t&&NU.move(t);delete S.asked[id];if(m&&m.msg)sentAfter(id,m,NU.clone(m.msg));};
/* S.ans keeps the answer the user gave, from the tap on, so that trying again never sends another one. */
NU.invite=function(id,answer){
  var t=NU.T(id),m=t&&NU.move(t);if(!m||m.kind!=='invite'||S.out[id])return;S.ans[id]={m:m.id,a:answer};S.errFor[id]=m.id;if(gate(id,function(){NU.invite(id,answer);}))return;var v=m.inv,word={accept:'Accepted',tentative:'Answered maybe',decline:'Declined'}[answer];
  var run=function(){NU.call(M365,'outlook_respond_to_event',{eventId:v.id,response:answer}).then(function(){
    outDone(id);var c=NU.T(id)||t,open=c.state==='open',d=NU.dOf(v.start),n=NU.iso(),p=still(id,m)?{moveAt:n,move:{state:'taken'}}:{};   /* as the task is now, five seconds later */
    if(open&&answer!=='decline'&&d>=NU.today()&&!NU.dateOf(c)){p.due=d;p.when=d;}if(open&&answer!=='decline'&&t.waitingOn&&c.waitingOn===t.waitingOn)Object.assign(p,{waitingOn:'',followUp:null,answered:null});
    NU.upT(id,p);NU.addThread(id,{by:'app',kind:'log',text:word+': '+v.title+', '+NU.fmtT(v.start)+'.'});
    if(open||!(S.toast&&S.toast.label))NU.toast(word+'. '+(p.due?'The task is on '+NU.fmtD(d)+' now.':''));if(NU.next)NU.next(id);
  },function(e){outDone(id);S.err[id]=why(e,true);NU.toast(S.err[id],{ms:8000});});};
  hold(id,({accept:'Accepting ',decline:'Declining '}[answer]||'Answering maybe to ')+NU.short(v.title,40)+'.',run,m.id,true);
};
NU.makeEvent=function(id){
  var t=NU.T(id),m=t&&NU.move(t);if(!m||m.kind!=='event'||S.out[id])return;S.errFor[id]=m.id;if(gate(id,function(){NU.makeEvent(id);}))return;var v=m.ev,z=v.tz||'UTC',at=NU.evAt(v,'start');if(!v.tz)try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||z;}catch(e){}
  var s=String(v.start).slice(0,16),e=String(v.end||'').slice(0,16);if(!e||e<=s){var d=new Date(s);d.setMinutes(d.getMinutes()+30);e=NU.dOf(d)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
  var i={subject:v.title,start:{dateTime:s+':00',timeZone:z},end:{dateTime:e+':00',timeZone:z}};if(v.body){i.body=v.body;i.bodyType='text';}
  if(v.with.length){i.attendees=v.with.map(function(a){return {email:a,type:'required'};});i.isOnlineMeeting=v.online!==false;}
  var o=oddSay(NU.guests(v)),ok=m.id+'|'+v.with.join();if(o&&sure[id]!==ok){sure[id]=ok;warn(id,o);return;}
  hold(id,v.with.length?'Inviting '+(v.with.length>2?v.with.length+' people':NU.guests(v).map(function(q){return q.n||q.a;}).join(' and '))+'.':'Putting it in your calendar.',function(){
    NU.call(M365,'outlook_create_event',i).then(function(){
      okPair(NU.guests(v));outDone(id);NU.addThread(id,{by:'app',kind:'log',text:(v.with.length?'Invitation sent: ':'In the calendar: ')+v.title+', '+NU.fmtT(at)+'.'});
      if(still(id,m))NU.upT(id,{moveAt:NU.iso(),move:NU.normMove({kind:'done',say:(v.with.length?'Invitation sent for ':'In your calendar for ')+NU.fmtT(at)+'.',by:'app'})});
      NU.toast(v.with.length?'Invitation sent.':'In your calendar.');if(NU.next)NU.next(id);
    },function(er){outDone(id);S.err[id]=why(er,true);NU.toast(S.err[id],{ms:8000});});
  },m.id,true);
};
/* Before the first message or answer on a device the user allows Microsoft 365. Asked on the tap, never in the middle of a send. */
function gate(id,go){
  var k=NU.okFor(M365);if(k==='granted')return false;
  if(k==='prompt'){delete S.err[id];NU.allow().then(function(){if(NU.okFor(M365)==='granted')go();else{S.err[id]=NU.connSay(M365,'consent_required');NU.changed();}});return true;}
  S.err[id]=NU.connSay(M365,'consent_required');NU.changed();return true;
  }
/* One tap on the button of a move. */
NU.take=function(id,arg){
  if(fresh(id))return;
  var t=NU.T(id),m=t&&NU.move(t);if(!m)return;var n=NU.iso(),took={moveAt:n,move:{state:'taken'}},bad=S.err[id];
  if(m.id.indexOf('old-')===0)took.moveNo=m.id;
  delete S.err[id];
  switch(m.kind){
    case 'message':return NU.send(id);
    case 'invite':return NU.invite(id,arg||(bad&&NU.ansOf(id,m))||'accept');
    case 'event':return NU.makeEvent(id);
    case 'ask':NU.upT(id,took);NU.solve(id,'You asked: "'+m.ask.q+'" My answer: '+arg,{pick:true});return;
    case 'read':NU.open(id,{doc:true});return;
    case 'steps':NU.upT(id,Object.assign(took,{steps:NU.steps(t).concat(m.steps.map(function(s){return {id:'s'+NU.uid(),text:s,done:false};}))}));NU.open(id);NU.toast(m.steps.length+' steps added.');break;
    case 'wait':var till=NU.isDate(arg)?arg:m.wait.until;NU.upT(id,Object.assign(took,{waitingOn:m.wait.who,waitAddr:m.wait.addr,waitSince:m.wait.since,followUp:till,answered:null,today:false,todayAt:null}));NU.toast('Waiting on '+m.wait.who+'. Back '+NU.fmtD(till)+'.',{label:'Undo',fn:function(){NU.upT(id,{waitingOn:t.waitingOn||'',followUp:t.followUp||null,today:!!t.today,move:NU.clone(m),moveAt:m.at,moveNo:null});}});if(NU.next)NU.next(id);break;
    case 'change':
      var p={},b={};['title','due','project','waitingOn'].forEach(function(k){if(m.patch[k]){p[k]=m.patch[k];b[k]=t[k]==null?null:t[k];}});if(p.due){p.when=p.due;}
      NU.upT(id,Object.assign(took,p));NU.toast('Changed.',{label:'Undo',fn:function(){NU.upT(id,b);}});if(NU.next&&S.run)NU.next(id);else if(S.prep)NU.solve(id,'',{auto:true});break;
    case 'link':NU.upT(id,took);if(NU.next)NU.next(id);break;
    case 'back':
      if(m.answered){NU.upT(id,{answered:null,waitingOn:'',followUp:null});NU.solve(id,'',{hint:'The person ~N~ waited on has answered. Read that answer first, then prepare what comes next.'});}
      else{NU.upT(id,{followUp:null});NU.solve(id,'',{hint:'~N~ waits on '+t.waitingOn+' since '+NU.dOf(t.waitSince||t.updatedAt)+' and nothing seems to have come. Look in mail and Teams whether an answer came after all. If not, write a short friendly nudge in the same thread. If yes, prepare what comes next.'});}
      break;
  }
};
/* Where the user presses "got it" on something the user read. */
NU.gotIt=function(id){var t=NU.T(id),m=t&&NU.move(t);if(!m)return;var p={moveAt:NU.iso(),move:{state:'taken'}};if(m.id.indexOf('old-')===0)p.moveNo=m.id;NU.upT(id,p);if(NU.next)NU.next(id);};
/* What a move's button says. Gold on the row only when the whole thing is on the screen. */
NU.label=function(m){
  switch(m.kind){
    case 'message':return m.msg.ch==='whatsapp'?'Open WhatsApp':m.msg.ch==='linkedin'?'Open LinkedIn':m.msg.reply?'Reply':'Send';
    case 'invite':return 'Accept';case 'event':return m.ev.with.length?'Send invite':'Put in calendar';case 'done':return 'Tick it off';
    case 'read':return 'Read';case 'steps':return 'Add steps';case 'link':return m.link.t||'Open';
    case 'wait':return 'Park it';case 'change':return 'Change it';case 'back':return m.answered?'Next step':'Write a nudge';
  }
  return 'Open';
};
})();
