/* NEXT Up, version 14. Taking a move. Nothing here runs without the user's tap, and a message the user sends can be stopped for five seconds. */
(function(){
'use strict';
var NU=window.NU,S=NU.S,M365=NU.M365;
S.out={};S.err={};S.asked={};
NU.CH={email:'Email',teams:'Teams',whatsapp:'WhatsApp',linkedin:'LinkedIn'};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function html(b){return String(b||'').replace(/\r/g,'').split(/\n{2,}/).map(function(p){return p.trim();}).filter(Boolean).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>';}).join('')||'<p></p>';}
NU.msgHtml=html;
/* Who a reply goes to: everyone in the thread, or only the one the user picked. */
NU.replyList=function(x){var w=x.who||[];if(x.all!==false||w.length<2)return w;var o=w.filter(function(q){return q.n===x.to;})[0]||w[0];return [{n:o.n,a:o.a}];};
/* The names as the user should see them before the user sends. */
NU.toLine=function(x){
  if(x.all!==false&&x.who&&x.who.length>1)return x.who.slice(0,3).map(function(p){return p.n;}).join(', ')+(x.who.length>3?' and '+(x.who.length-3)+' more':'');
  return x.to||x.addr||'';
};
/* What stands between this message and the user's tap, in words. Empty when it can go. */
NU.sendGap=function(x){
  if(!String(x.body||'').trim())return 'The message is empty.';
  if(x.ch==='email'){if(!x.reply&&!NU.emails(x.addr).length)return 'Add an email address first.';if(!x.reply&&!String(x.subject||'').trim())return 'Add a subject first.';}
  if(x.ch==='teams'&&!x.chatId&&!NU.emails(x.addr).length)return 'Add their Teams address first.';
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
    var chat=x.chatId;if(!chat){chat=findChat(await NU.call(M365,'teams_create_chat',{members:[to[0]],chatType:'oneOnOne'}));if(!chat)throw {code:'no_chat',message:'Teams did not give back the chat.'};}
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
    NU.upT(id,{move:{msg:{draftId:d}}});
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
  var t=NU.T(id),n=NU.iso(),to=NU.toLine(x);if(!t)return;
  NU.addThread(id,{by:'me',kind:'sent',text:'Sent to '+to+' on '+NU.CH[x.ch]+'.',out:'sent',send:Object.assign({ch:x.ch,to:to,addr:x.addr,subject:x.subject,body:x.body,state:'sent',at:n,by:'me'},x.was&&x.was!==x.body&&NU.S.count!==false?{was:x.was}:{})});
  if(x.then==='wait'){
    var back=NU.workday(Math.max(1,x.days||3));
    NU.upT(id,{move:{state:'taken'},moveAt:n,waitingOn:x.to||to,waitAddr:x.ch==='email'?((x.reply&&NU.replyList(x)[0]||{}).a||NU.emails(x.addr)[0]||''):'',waitSince:n,followUp:back,answered:null,today:false,todayAt:null});
    NU.toast('Sent. It comes back '+NU.fmtD(back)+' if '+(String(x.to||to).split(' ')[0])+' has not answered.',{label:'Tick it off',ms:8000,fn:function(){NU.finish(id);}});
  }else{
    NU.upT(id,{moveAt:n,move:NU.normMove({kind:'done',say:'Sent to '+NU.short(x.to||to,40)+' at '+NU.fmtT(n)+'.',by:'app'})});
    NU.toast('Sent to '+NU.short(x.to||to,40)+'.',{label:'Tick it off',ms:8000,fn:function(){NU.finish(id);}});
  }
  if(NU.next)NU.next(id);
}
var timers={};
function hold(id,words,go){
  if(S.out[id])return;delete S.err[id];
  var fire=function(){clearTimeout(timers[id]&&timers[id].t);if(!timers[id])return;delete timers[id];S.out[id]={at:Date.now(),live:true};NU.changed();go();};
  S.out[id]={at:Date.now()};timers[id]={t:setTimeout(fire,5000),fire:fire};
  NU.toast(words,{label:'Undo',ms:5000,fn:function(){NU.unsend(id);}});
}
NU.unsend=function(id){if(!timers[id])return;clearTimeout(timers[id].t);delete timers[id];delete S.out[id];NU.toast('Stopped. Nothing went out.');};
/* Leaving the page inside those five seconds sends it, as the user asked. */
document.addEventListener('visibilitychange',function(){if(document.hidden)Object.keys(timers).forEach(function(k){timers[k].fire();});});
NU.send=function(id){
  var t=NU.T(id),m=t&&NU.move(t);if(!m||m.kind!=='message'||S.out[id])return;
  var x=NU.clone(m.msg),gap=NU.sendGap(x);if(gap){S.err[id]=gap;NU.changed();return;}
  if(gate(id,function(){NU.send(id);}))return;
  if(x.reply&&!(x.who||[]).length){
    S.out[id]={at:Date.now(),live:true};NU.changed();
    NU.replyTo(x,{}).then(function(){delete S.out[id];NU.upT(id,{move:{msg:{who:x.who,addr:x.addr,to:x.to,subject:x.subject}}});S.err[id]='It goes to '+NU.toLine(x)+'. Press send once more.';NU.changed();},function(e){delete S.out[id];S.err[id]=NU.HARD[e&&e.code]?NU.connSay(M365,e.code):'The mail this answers could not be read. Open it in Outlook.';NU.changed();});
    return;
  }
  hold(id,'Sending to '+NU.short(NU.toLine(x),50)+'.',function(){
    deliver(id,x).then(function(){delete S.out[id];sentAfter(id,m,x);if(NU.chime)NU.chime();},function(e){delete S.out[id];S.err[id]=why(e);NU.toast(S.err[id],{ms:8000});});
  });
};
/* WhatsApp and LinkedIn: the link opened, now the user says whether it went. */
NU.opened=function(id){S.asked[id]=true;NU.changed();};
NU.wentOut=function(id){var t=NU.T(id),m=t&&NU.move(t);delete S.asked[id];if(m&&m.msg)sentAfter(id,m,NU.clone(m.msg));};
NU.invite=function(id,answer){
  var t=NU.T(id),m=t&&NU.move(t);if(!m||m.kind!=='invite'||S.out[id])return;if(gate(id,function(){NU.invite(id,answer);}))return;var v=m.inv,word={accept:'Accepted',tentative:'Answered maybe',decline:'Declined'}[answer];
  var run=function(){NU.call(M365,'outlook_respond_to_event',{eventId:v.id,response:answer}).then(function(){
    delete S.out[id];var d=NU.dOf(v.start),n=NU.iso(),p={moveAt:n,move:{state:'taken'}};if(answer!=='decline'&&d>=NU.today()&&!NU.dateOf(t)){p.due=d;p.when=d;}if(answer!=='decline'&&t.waitingOn)Object.assign(p,{waitingOn:'',followUp:null,answered:null});
    NU.upT(id,p);NU.addThread(id,{by:'app',kind:'log',text:word+': '+v.title+', '+NU.fmtT(v.start)+'.'});
    NU.toast(word+'. '+(p.due?'The task is on '+NU.fmtD(d)+' now.':''));if(NU.next)NU.next(id);
  },function(e){delete S.out[id];S.err[id]=why(e,true);NU.toast(S.err[id],{ms:8000});});};
  if(answer==='accept'){S.out[id]={at:Date.now(),live:true};NU.changed();run();}
  else hold(id,(answer==='decline'?'Declining ':'Answering maybe to ')+NU.short(v.title,40)+'.',run);
};
NU.makeEvent=function(id){
  var t=NU.T(id),m=t&&NU.move(t);if(!m||m.kind!=='event'||S.out[id])return;if(gate(id,function(){NU.makeEvent(id);}))return;var v=m.ev,z=v.tz||'UTC',at=NU.evAt(v,'start');if(!v.tz)try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||z;}catch(e){}
  var s=String(v.start).slice(0,16),e=String(v.end||'').slice(0,16);if(!e||e<=s){var d=new Date(s);d.setMinutes(d.getMinutes()+30);e=NU.dOf(d)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
  var i={subject:v.title,start:{dateTime:s+':00',timeZone:z},end:{dateTime:e+':00',timeZone:z}};if(v.body){i.body=v.body;i.bodyType='text';}
  if(v.with.length){i.attendees=v.with.map(function(a){return {email:a,type:'required'};});i.isOnlineMeeting=v.online!==false;}
  hold(id,v.with.length?'Inviting '+NU.short(v.names||v.with.join(', '),50)+'.':'Putting it in your calendar.',function(){
    NU.call(M365,'outlook_create_event',i).then(function(){
      delete S.out[id];NU.addThread(id,{by:'app',kind:'log',text:(v.with.length?'Invitation sent: ':'In the calendar: ')+v.title+', '+NU.fmtT(at)+'.'});
      NU.upT(id,{moveAt:NU.iso(),move:NU.normMove({kind:'done',say:(v.with.length?'Invitation sent for ':'In your calendar for ')+NU.fmtT(at)+'.',by:'app'})});
      NU.toast(v.with.length?'Invitation sent.':'In your calendar.');if(NU.next)NU.next(id);
    },function(er){delete S.out[id];S.err[id]=why(er,true);NU.toast(S.err[id],{ms:8000});});
  });
};
/* Before the first message or answer on a device the user allows Microsoft 365. Asked on the tap, never in the middle of a send. */
function gate(id,go){
  var k=NU.okFor(M365);if(k==='granted')return false;
  if(k==='prompt'){delete S.err[id];NU.allow().then(function(){if(NU.okFor(M365)==='granted')go();else{S.err[id]=NU.connSay(M365,'consent_required');NU.changed();}});return true;}
  S.err[id]=NU.connSay(M365,'consent_required');NU.changed();return true;
}
/* One tap on the button of a move. */
NU.take=function(id,arg){
  var t=NU.T(id),m=t&&NU.move(t);if(!m)return;var n=NU.iso(),took={moveAt:n,move:{state:'taken'}};
  if(m.id.indexOf('old-')===0)took.moveNo=m.id;
  delete S.err[id];
  switch(m.kind){
    case 'message':return NU.send(id);
    case 'invite':return NU.invite(id,arg||'accept');
    case 'event':return NU.makeEvent(id);
    case 'ask':NU.upT(id,took);NU.solve(id,'You asked: "'+m.ask.q+'" My answer: '+arg);return;
    case 'read':NU.open(id,{doc:true});return;
    case 'steps':NU.upT(id,Object.assign(took,{steps:NU.steps(t).concat(m.steps.map(function(s){return {id:'s'+NU.uid(),text:s,done:false};}))}));NU.open(id);NU.toast(m.steps.length+' steps added.');break;
    case 'wait':NU.upT(id,Object.assign(took,{waitingOn:m.wait.who,waitAddr:m.wait.addr,waitSince:m.wait.since,followUp:m.wait.until,answered:null,today:false,todayAt:null}));NU.toast('Waiting on '+m.wait.who+'. Back '+NU.fmtD(m.wait.until)+'.',{label:'Undo',fn:function(){NU.upT(id,{waitingOn:t.waitingOn||'',followUp:t.followUp||null,today:!!t.today,move:NU.clone(m),moveAt:m.at,moveNo:null});}});if(NU.next)NU.next(id);break;
    case 'change':
      var p={},b={};['title','due','project','waitingOn'].forEach(function(k){if(m.patch[k]){p[k]=m.patch[k];b[k]=t[k]==null?null:t[k];}});if(p.due){p.when=p.due;}
      NU.upT(id,Object.assign(took,p));NU.toast('Changed.',{label:'Undo',fn:function(){NU.upT(id,b);}});if(NU.next&&S.run)NU.next(id);else if(S.prep)NU.solve(id,'',{auto:true});break;
    case 'link':NU.upT(id,took);if(NU.next)NU.next(id);break;
    case 'back':
      if(m.answered){NU.upT(id,{answered:null,waitingOn:'',followUp:null});NU.solve(id,'',{hint:'The person ~N~ waited on has answered: "'+m.say+'" Read that answer first, then prepare what comes next.'});}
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
/* A message short enough to read on the row can go from the row. Anything longer opens first. */
NU.fitsRow=function(m){return m.kind!=='message'||(String(m.msg.body||'').length<=150&&!/\n/.test(m.msg.body||'')&&!NU.sendGap(m.msg));};
})();
