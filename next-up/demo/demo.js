/* The stage for the live demo. The app is the real one, untouched. Everything around it is played: the people are invented,
   the mail and the calendar are made up, and Claude's lines are written here. Nothing leaves this page and nothing is kept. */
(function(){
'use strict';
/* ---------- a memory that forgets when the page closes ---------- */
var mem={};try{Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:function(k){return k in mem?mem[k]:null;},setItem:function(k,v){mem[k]=String(v);},removeItem:function(k){delete mem[k];},key:function(i){return Object.keys(mem)[i]||null;},get length(){return Object.keys(mem).length;}}});}catch(e){}
window.__NU_CTX={built:'',me:{name:'Alex Berg',first:'Alex',email:'alex@example.com',also:[],domain:'example.com',company:'the events team',about:'runs an events team'},
  people:[{n:'Marco Rinaldi',c:'Rinaldi Stages',e:'marco@stages.example',a:['Marco']},{n:'Freya Holm',c:'events team',e:'freya@example.com',a:['Freya']},{n:'Tomas Reis',c:'Lisbon venue',e:'tomas@venue.example',a:['Tomas']},{n:'Priya Nair',c:'partner',e:'priya@partner.example',a:['Priya']},{n:'Sam Okoro',c:'events team',e:'sam@example.com',a:['Sam']},{n:'Nadia Weiss',c:'photographer',e:'nadia@photo.example',a:['Nadia']}],spellings:[],voice:['Short and friendly.']};
var P={};window.__NU_CTX.people.forEach(function(p){P[p.a[0].toLowerCase()]=p;});

/* ---------- days, counted from the visitor's own today ---------- */
var T0=new Date();T0.setHours(12,0,0,0);
function day(n){var d=new Date(T0);d.setDate(d.getDate()+n);return d;}
/* the next such weekday, and never between Christmas and New Year */
function next(w,min){for(var i=min||2;i<26;i++){var d=day(i),m=d.getMonth(),n=d.getDate();if(d.getDay()===w&&!(m===11&&n>22)&&!(m===0&&n<4))return i;}return min;}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function nice(d){return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}).replace(',','');}
function iso(n,h,m){var d=day(n);d.setHours(h,m||0,0,0);return d.toISOString();}
function wall(n,t){return ymd(day(n))+'T'+t;}
/* the last working day before today, and the ones before that, never a holiday at the end of the year */
function back(n){for(var i=-1;i>-20;i--){var d=day(i),w=d.getDay(),m=d.getMonth(),k=d.getDate();if(w===0||w===6||(m===11&&k>23)||(m===0&&k===1))continue;if(!--n)return i;}return -n;}
var FRI=next(5),TUE=next(2,3),THU=next(4,3),YES=back(1),BEF=back(2),OLD=back(4);
var tz='UTC';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';}catch(e){}

/* ---------- what is on the list when the curtain goes up ---------- */
function mv(kind,say,from,x){return Object.assign({id:'m'+kind+Math.random().toString(36).slice(2,6),kind:kind,say:say,from:from,at:iso(0,5,40),by:'night',state:'ready'},x);}
function task(i,title,project,move,x){return Object.assign({title:title,type:'todo',state:'open',today:false,project:project,due:null,when:null,why:'',words:'',notes:'',steps:[],waitingOn:'',rank:Date.now()-i*6e5,createdAt:iso(-1,16-Math.min(i,8),20),updatedAt:iso(0,5,40),claude:{status:'none'},move:move||null,moveAt:move?iso(0,5,40):null,source:{kind:'typed'}},x);}
function msg(who,ch,subject,body,then,days){return {msg:{ch:ch,to:who.n,addr:who.e,cc:'',subject:subject,body:body,reply:'',all:true,who:[],draftId:'',chatId:'',then:then||'wait',days:days||3,phone:'',link:''}};}
var LISTS={summit:{name:'Spring summit',icon:'🏛️',line:'Stage and room to confirm this week.',next:'Say yes to the stage.'},retreat:{name:'Retreats',icon:'🌴',line:'Lisbon is the favourite.',next:'Site visit on '+nice(day(TUE))+'.'},pod:{name:'Podcast',icon:'🎙️',line:'',next:''},trips:{name:'Trips',icon:'✈️',look:'calendar',line:'',next:''}};
var F={suggestions:{},captures:{c0:{text:'x',items:[],updates:[],state:'filed',via:'typed',at:iso(-9,9)}},meetings:{},notices:{},thread:{},meta:{app:{mondayItemId:'0',prep:true}},projects:{},tasks:{}};
Object.keys(LISTS).forEach(function(k,i){F.projects[k]=Object.assign({dates:[],notes:[],archived:false,order:i+1,createdAt:iso(-30,9),lineAt:iso(0,5,40),lineBy:'night'},LISTS[k]);});
F.projects.trips.dates=[{id:'d1',title:'Lisbon, site visit',from:ymd(day(TUE)),to:ymd(day(TUE+1)),state:'fixed',when:'',t:iso(-3,9)},{id:'d2',title:'Berlin, partner day',from:ymd(day(TUE+16)),to:ymd(day(TUE+17)),state:'fixed',when:'',t:iso(-3,9)},{id:'d3',title:'Skiing',from:ymd(day(TUE+38)),to:ymd(day(TUE+42)),state:'open',when:'some time after the summit',t:iso(-3,9)}];
F.tasks={
 t1:task(1,'Confirm the photographer','summit',mv('message','Nadia needs a yes for both days before '+nice(day(FRI))+'.',['Nadia, mail '+nice(day(YES))],msg(P.nadia,'email','Yes to both days','Hi Nadia, yes to both days. Please send the invoice to finance. Looking forward to it! Alex','done'))),
 t2:task(2,'Pick a room for the opening night','summit',mv('ask','Freya needs one word before '+nice(day(FRI))+'.',['Freya, Teams '+nice(day(YES))],{ask:{q:'Main hall or terrace?',opts:['Main hall','Terrace']}})),
 t3:task(3,'Prepare for the podcast on '+nice(day(FRI)),'pod',mv('read','One page on Priya, and five questions worth asking.',['Priya, mail '+nice(day(BEF)),'Partner call, '+nice(day(OLD))],{doc:{title:'Priya Nair, in one page',text:'**The short version:** she built the partner programme from nothing and she is happy to say what did not work. That is the episode.\n\n## Ask her\n1. What did the first ten partners get wrong about you?\n2. Which rule did you break first, and was it worth it?\n3. When do you say no to money?\n4. What would you never build again?\n5. What are you working on that nobody has asked about yet?\n\n## Good to know\n- She prefers mornings. You start at 10:00.\n- She asked for the questions one day before. This page is short enough to send.\n- Last time you spoke, you promised her the delegate list.',links:[]}}),{due:ymd(day(FRI)),when:ymd(day(FRI))}),
 t4:task(4,'Get the crew together before the walkthrough','summit',mv('event','All three of you are free on '+nice(day(THU))+' at 09:00.',['Calendars, '+nice(day(0))],{ev:{title:'Crew briefing',start:wall(THU,'09:00'),end:wall(THU,'09:30'),tz:tz,with:['freya@example.com','sam@example.com'],names:'Freya and Sam',body:'Half an hour, then we walk the stage at 10:00.',online:false}})),
 t5:task(5,'Send Priya the delegate list','pod',mv('done','Sent on '+nice(day(YES))+' at 16:40. She wrote back: got it.',['Sent mail '+nice(day(YES))],{})),
 t6:task(6,'Get the permit for the terrace','summit',mv('steps','Three things, in this order. The office answers in five days.',['Venue handbook, mail '+nice(day(OLD))],{steps:['Ask Tomas for the ground plan with the exits','Fill in the form from the city, two pages','Send both to the permit office before '+nice(day(FRI+7))]})),
 t7:task(7,'Water the office plant',null,null,{moveAt:iso(0,5,40),moveNote:'Only you can do this one.'}),
 w1:task(8,'Final menu for the summit','summit',null,{waitingOn:'Sam Okoro',waitAddr:'',waitSince:iso(OLD,10),followUp:ymd(day(3))}),
 d1:task(9,'Book the flight to Lisbon','trips',null,{state:'done',doneAt:iso(-1,11)}),
 d2:task(10,'Thank the Cyprus speakers','retreat',null,{state:'done',doneAt:iso(-1,15)})
};
/* what got finished in the weeks before */
[['Book the hotel for the crew','summit'],['Send the floor plan to the venue','summit'],['Answer the caterer','summit'],['Pick the opening music','summit'],['Invite Priya to the podcast','pod'],['Order the badges','summit'],['Move the partner day','trips'],['Sign off the first budget','summit'],['Thank Nadia for the photos','summit'],['Find a studio for the podcast','pod'],['Compare three stage builders','summit'],['Ask Sam for the crew list','summit'],['Choose a week for the retreat','retreat'],['Cancel the old room','retreat'],['Write the welcome note','summit']].forEach(function(x,i){F.tasks['o'+i]=task(12+i,x[0],x[1],null,{state:'done',createdAt:iso(-12-i*3,9),doneAt:iso(-8-Math.round(i*2.6),10+i%7)});});
F.suggestions={s1:{kind:'task',title:'Send Priya the five questions',why:'She asked for them one day before the recording on '+nice(day(FRI))+'.',project:'pod',move:mv('message','She asked for the questions one day before.',['Priya, mail '+nice(day(BEF))],msg(P.priya,'email','The five questions','Hi Priya, here are the five questions for '+nice(day(FRI))+'. Change what you like. Alex','done')),state:'pending',createdAt:iso(0,5,40)}};
F.meetings={f1:{title:'Production sync',at:iso(YES,14),source:'fathom',mins:42,summary:['Production needs 12 metres of stage.','Marco sends the contract as soon as it is confirmed.','The carpet colour is still open.'],people:[{label:'A',name:'Alex Berg',me:true},{label:'B',name:'Freya Holm'},{label:'C',name:'Sam Okoro'}],recs:[{id:'r1',kind:'task',state:'pending',title:'Pick the colour for the stage carpet',why:'Freya waits for your answer.',who:'Alex',at:'21:14',project:'summit',quote:'Alex, you pick the colour and I order it.'}],
  more:[{id:'x1',kind:'task',state:'pending',title:'Ask Sam if the lights are ordered',why:'Nobody took it.',who:'Sam',at:'28:40',project:'summit',quote:'Somebody should check the lights.'}],state:'ready',by:'night',parts:0},
 f2:{title:'Call with Priya',at:iso(BEF,10),source:'fathom',mins:25,summary:['Priya wants the questions one day before.','She starts at 10:00 and has one hour.'],people:[{label:'A',name:'Alex Berg',me:true},{label:'B',name:'Priya Nair'}],recs:[],more:[],state:'ready',by:'night',parts:0},
 f3:{title:'Lisbon venue, first look',at:iso(OLD,15),source:'fathom',mins:55,summary:['The big room fits 300.','Tomas sends an invitation for the walk through.'],people:[{label:'A',name:'Alex Berg',me:true},{label:'B',name:'Tomas Reis'},{label:'C',name:'Freya Holm'}],recs:[],more:[],state:'ready',by:'night',parts:0}};

/* ---------- the made-up office behind it ---------- */
var MAIL=[{id:'AAMkADmarco0000000000000001',senderName:'Marco Rinaldi',sender:'marco@stages.example',subject:'Second quote, stage',summary:'Second quote attached. I can hold the price until Friday.',receivedDateTime:iso(YES,9,14)},{id:'AAMkADtomas0000000000000002',senderName:'Tomas Reis',sender:'tomas@venue.example',subject:'Lisbon site visit',summary:'I sent you an invitation for the walk through. Does the time work?',receivedDateTime:iso(YES,11,2)},{id:'AAMkADnadia0000000000000003',senderName:'Nadia Weiss',sender:'nadia@photo.example',subject:'Dates',summary:'Can you confirm both days before Friday?',receivedDateTime:iso(YES,15,30)}];
var CAL=[{id:'evt-lisbon-0001',subject:'Lisbon site visit',start:{dateTime:wall(TUE,'10:00:00'),ianaTimeZone:tz},end:{dateTime:wall(TUE,'12:00:00'),ianaTimeZone:tz},organizerName:'Tomas Reis',organizer:'tomas@venue.example',calendarOwnerResponse:'notResponded',isOrganizer:false,namedAttendees:[]},{id:'evt-walk-0002',subject:'Stage walkthrough',start:{dateTime:wall(THU,'10:00:00'),ianaTimeZone:tz},end:{dateTime:wall(THU,'11:00:00'),ianaTimeZone:tz},organizerName:'Freya Holm',organizer:'freya@example.com',calendarOwnerResponse:'accepted',isOrganizer:false,namedAttendees:[]}];
function wait(ms,sig){if(on&&sig)ms*=.55;return new Promise(function(ok,no){var t=setTimeout(ok,ms);if(sig)sig.addEventListener('abort',function(){clearTimeout(t);no({code:'cancelled'});});});}
function give(a){return {content:[{type:'text',text:JSON.stringify(a)}]};}
function office(server,tool,i,o){var s=o&&o.signal;
  if(tool==='outlook_email_search')return wait(620,s).then(function(){var q=String(i.sender||i.recipient||i.query||'').toLowerCase();return give(MAIL.filter(function(m){return (m.sender+' '+m.senderName+' '+m.subject+' '+m.summary).toLowerCase().indexOf(q.split(' ')[0])>=0;}));});
  if(tool==='outlook_calendar_search')return wait(560,s).then(function(){return give(CAL.filter(function(e){return e.start.dateTime>=i.afterDateTime&&e.start.dateTime<i.beforeDateTime;}));});
  if(tool==='chat_message_search')return wait(640,s).then(function(){return give([{id:'1',from:'Freya Holm',createdDateTime:iso(YES,16,2),summary:'Final answer from production: we go with 12 metres.'}]);});
  if(tool==='search_people')return wait(420,s).then(function(){return give([]);});
  if(tool==='find_meeting_availability')return wait(700,s).then(function(){return give([{meetingTimeSuggestions:[{organizerAvailability:'free',attendeeAvailability:[],meetingTimeSlot:{start:{dateTime:wall(THU,'14:00:00'),ianaTimeZone:tz}}}]}]);});
  if(tool==='get_updates')return Promise.resolve({content:[{type:'text',text:'{"updates":[]}'}]});
  if(tool==='read_resource')return wait(400,s).then(function(){return give([]);});
  return wait(500,s).then(function(){return give([{ok:true,id:'AAMkADsent000000000000000009'}]);});
}

/* ---------- Claude's lines ---------- */
var FILM='ok so Freya needs the new floor plan and chase Marco on the stage quote oh and did we answer Tomas about Lisbon';
var VERB='(?:send|chase|ask|tell|remind|thank|write|email|mail|message|text|call|book|buy|pick|find|compare|prepare|plan|pay|answer|reply|check|get|order|fix|cancel|move|invite|meet|water|draft|finish|update|review|sign|print|organi[sz]e|set up|look)';
function cap1(s){s=s.trim();return s.charAt(0).toUpperCase()+s.slice(1);}
function dateIn(s){var m=s.match(/\b(today|tonight|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);if(!m)return '';var w=m[1].toLowerCase();if(w==='today'||w==='tonight')return ymd(day(0));if(w==='tomorrow')return ymd(day(1));return ymd(day(next(['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].indexOf(w),1)));}
function listOf(s){return /podcast|episode|priya/i.test(s)?'Podcast':/lisbon|retreat|tomas/i.test(s)?'Retreats':/flight|hotel|trip|train/i.test(s)?'Trips':/stage|room|terrace|floor|crew|menu|speaker|summit|venue|marco|freya|nadia|sam\b/i.test(s)?'Spring summit':'';}
function sort(note){
  if(/marco/i.test(note)&&/freya/i.test(note)&&/tomas/i.test(note))return [['Send Freya the new floor plan','Freya needs the new floor plan'],['Chase Marco about the stage quote','chase Marco on the stage quote'],['Answer Tomas about Lisbon','did we answer Tomas about Lisbon']].map(function(x){return {title:x[0],list:listOf(x[0]),date:'',today:false,waiting_on:'',steps:[],claude:'',help:true,into:'',quote:x[1]};});
  var s=note.replace(/\s+/g,' ').replace(/^(ok(ay)?|so|hey|hi|please|oh|um+|uh+)[,\s]+/gi,'').replace(/^(ok(ay)?|so|please)[,\s]+/gi,'');
  return s.split(new RegExp('\\s*(?:[;\\n]|\\.\\s|,?\\s+(?:oh\\s+)?and(?:\\s+then|\\s+also)?\\s+(?='+VERB+'\\b)|,\\s*(?='+VERB+'\\b))\\s*','i')).map(function(p){return p.replace(/^(?:i (?:need|have|want) to|we (?:need|have) to|don'?t forget to|remember to|can you|could you|please|also|then)\s+/i,'').replace(/[.!?\s]+$/,'');}).filter(function(p){return p.length>2;}).slice(0,8).map(function(p){
    var err=new RegExp('^(?:water|buy|pick up|call|pay|fix|clean|cook|run|walk)\\b','i').test(p);
    return {title:cap1(p).slice(0,120),list:listOf(p),date:dateIn(p),today:/\btoday|tonight|urgent\b/i.test(p),waiting_on:'',steps:[],claude:'',help:!err,into:'',quote:p};});
}
function who(s){for(var k in P)if(new RegExp('\\b'+k+'\\b','i').test(s))return P[k];return null;}
function talk(p,subject,body,say,from,then){var inside=/@example\.com$/.test(p.e);return Object.assign({kind:'message',say:say,from:from||[]},msg(p,inside?'teams':'email',subject,body,then));}
var STAGE='Hi Marco, we go for the 12 metre stage in your second quote. Can you hold the price and send me the contract before Friday? Thanks, Alex';
function stage(told){
  var b=STAGE,say='Freya confirmed 12 metres. Marco holds the price until '+nice(day(FRI))+'.';
  if(/short/i.test(told))b='Hi Marco, 12 metres it is. Contract before Friday? Thanks, Alex';
  else if(/ital/i.test(told))b='Ciao Marco, prendiamo il palco da 12 metri della seconda offerta. Puoi tenere il prezzo e mandarmi il contratto entro venerdì? Grazie, Alex';
  else if(/price|cheap|discount|lower|expens|money/i.test(told))b='Hi Marco, we take the 12 metre stage. Can you do 5 percent less if we sign this week? Then please send me the contract before Friday. Thanks, Alex';
  else if(/warm|friend|nice|kind/i.test(told))b='Hi Marco, thank you for being so quick with this. We go for the 12 metre stage. Can you hold the price and send me the contract before Friday? All the best, Alex';
  else if(/german|deutsch/i.test(told))b='Hallo Marco, wir nehmen die 12-Meter-Bühne aus dem zweiten Angebot. Kannst du den Preis halten und mir den Vertrag bis Freitag schicken? Danke, Alex';
  else if(told)say='This demo knows five changes: shorter, warmer, a better price, in Italian, in German.';
  return talk(P.marco,'Second quote, 12 metre stage',b,say,['Marco, mail '+nice(day(YES)),'Freya, Teams '+nice(day(YES)),'Production sync, '+nice(day(YES))]);
}
function own(title){return {kind:'read',say:'Your own Claude would look this up now. This one only knows its script.',from:[],doc:{title:'What happens here in your own NEXT Up',text:'This page is a demo, so Claude has a script and this task is not in it.\n\nIn your own copy it now reads your mail, your calendar, Teams and your meetings for **'+title.replace(/[*_`]/g,'')+'**. About half a minute later one of these stands here:\n\n- the message, written the way you write\n- an invitation to accept, or one to send\n- a page to read, with the answer first\n- the steps, when it is a bigger job\n- one question, when only you can decide\n\nTry the demo with someone it knows: *Thank Priya for the introduction*, or *Ask Sam if the lights are ordered*.',links:[]}};}
/* The three lines behind a task, for someone who has forgotten what it was about. */
function story(title){
  var s=title.toLowerCase(),y=nice(day(YES)),A=[
   [/photographer|nadia/,'Nadia takes the pictures at the summit. She keeps both days free for you.','She asked for a yes on '+y+'.','Say yes to both days.',['Nadia, mail '+y]],
   [/opening night|room for/,'Freya books the room for the opening night.','Two rooms are left. She asked on '+y+'.','Pick the main hall or the terrace.',['Freya, Teams '+y]],
   [/stage quote|marco/,'Marco builds the stage. You asked him for a second quote.','He holds the price until '+nice(day(FRI))+'. Freya confirmed 12 metres.','Say yes, and ask for the contract.',['Marco, mail '+y,'Freya, Teams '+y]],
   [/lisbon|tomas/,'Tomas shows you the venue in Lisbon.','He sent an invitation for '+nice(day(TUE))+' at 10:00.','Accept it. You are free.',['Tomas, mail '+y]],
   [/podcast|priya/,'Priya is the guest of the next episode.','The recording is on '+nice(day(FRI))+' at 10:00.','Read one page, then send her the questions.',['Priya, mail '+nice(day(BEF))]],
   [/permit|terrace/,'The terrace needs a permit from the city.','The office answers in five days.','Start with the ground plan from Tomas.',['Venue handbook, mail '+nice(day(OLD))]],
   [/menu/,'Sam makes the final menu for the summit.','Sam has had it since '+nice(day(OLD))+'.','Nothing yet. It comes back by itself.',['Teams '+nice(day(OLD))]],
   [/crew|walkthrough/,'Freya, Sam and you walk the stage together.','The walk is on '+nice(day(THU))+' at 10:00.','Put half an hour in the calendar before it.',['Calendars, '+nice(day(0))]]],
  h=A.filter(function(a){return a[0].test(s);})[0];
  return h?{what:h[1],now:h[2],todo:h[3],from:h[4]}:{what:'You added this one yourself.',now:'The demo has a script, and this task is not in it.',todo:'In your own copy Claude reads up on it here.',from:[]};
}
/* The parts of the script: which lookups to show, then the step. */
function scene(title,told,hint){
  var s=title.toLowerCase(),p=who(title),first=p&&p.a[0],r;
  if(/steps/i.test(hint)&&/small|break|split|steps/i.test(hint)&&!told)return {look:[['meetings',{query:title}]],out:{kind:'steps',say:'Four steps. The first one takes ten minutes.',from:[],steps:['Write down what done looks like, in one line','Ask the one person who has done it before','Do the part others wait for first','Put a date on the rest']}};
  if(p===P.marco||/stage quote/.test(s))return {look:[['search_mail',{from:'marco@stages.example'}],['search_teams',{query:'stage metres'}],['meetings',{query:'production sync stage'}],['calendar',{from:ymd(day(0)),to:ymd(day(THU+1))}]],out:stage(told)};
  if(p===P.freya&&/floor plan/.test(s))return {look:[['search_mail',{to:'freya@example.com',query:'floor plan'}],['search_teams',{query:'floor plan'}]],out:{kind:'done',say:'Sent on '+nice(day(YES))+' at 17:05. Freya wrote back: perfect, thanks.',from:['Sent mail '+nice(day(YES)),'Freya, Teams '+nice(day(YES))]}};
  if(p===P.tomas&&/lisbon|answer/.test(s))return {look:[['search_mail',{from:'tomas@venue.example'}],['calendar',{from:ymd(day(0)),to:ymd(day(TUE+1))}]],out:{kind:'invite',say:'He invited you for '+nice(day(TUE))+' at 10:00. You are free.',from:['Tomas, mail '+nice(day(YES)),'Calendar'],inv:{id:'evt-lisbon-0001'}}};
  if(/opening night|room for/.test(s)&&told)return {look:[['search_teams',{query:'opening night room'}]],out:talk(P.freya,'Opening night',/hall\W*$/i.test(told)?'Main hall for the opening night. Can you tell the venue today? Thanks!':'Terrace for the opening night. Can you book the heaters as well? Thanks!','Freya can tell the venue today.',['Your answer, '+nice(day(0))],'done')};
  if(/final menu/.test(s))return {look:[['search_teams',{query:'menu'}]],out:talk(P.sam,'Final menu','Hi Sam, how far are you with the final menu? The venue asks for it this week.','Sam has had it since '+nice(day(OLD))+'.',['Teams '+nice(day(OLD))])};
  if(p&&(r=title.match(new RegExp('\\b(thank|ask|tell|remind|chase|write|email|mail|message|text|answer|reply(?: to)?|send|invite|meet|call|book)\\b[^]*?\\b'+first+'\\b\\s*(.*)$','i')))){
    var v=r[1].toLowerCase(),x=r[2].replace(/[.!?]+$/,'').trim(),b='Hi '+first+', ',look=[['search_mail',{from:p.e}],[/@example\.com/.test(p.e)?'search_teams':'calendar',/@example\.com/.test(p.e)?{query:first}:{from:ymd(day(0)),to:ymd(day(7))}]];
    if(/meet|invite|call|book|lunch|coffee|dinner/.test(v+' '+s)&&v!=='thank'&&v!=='tell')return {look:[['free_times',{emails:[p.e],from:ymd(day(1)),to:ymd(day(8)),minutes:30}]],out:{kind:'event',say:'You are both free on '+nice(day(THU))+' at 14:00.',from:['Both calendars, '+nice(day(0))],ev:{title:/lunch|coffee|dinner/i.test(s)?cap1((s.match(/lunch|coffee|dinner/i)||['Meeting'])[0])+' with '+first:'Alex and '+first,start:wall(THU,'14:00'),end:wall(THU,'14:30'),with:[p.e],names:p.n,body:'',online:true}}};
    if(v==='thank')b+='thank you'+(x?' '+x.replace(/^that\b/i,'for'):' for this')+'. It helped a lot. Alex';
    else if(v==='tell')b+=x.replace(/^that\s+/i,'')+'. Alex';
    else if(v==='remind')b+='a small reminder '+(x||'about this')+'. Thanks, Alex';
    else if(/^(if|whether|when|what|where|who|how|which|why)\b/i.test(x))b+='can you tell me '+x+'? Thanks, Alex';
    else if(/^to\s/i.test(x))b+='can you '+x.replace(/^to\s+/i,'')+'? Thanks, Alex';
    else if(/^for\s/i.test(x))b+='can you send me '+x.replace(/^for\s+/i,'')+'? Thanks, Alex';
    else if(v==='send')b+='here is '+(x||'what you asked for')+'. Alex';
    else b+='where are we with '+(x.replace(/^(about|on|regarding)\s+/i,'')||'this')+'? Thanks, Alex';
    b=b.replace(/\bmy\b/g,'my').replace(/\s+/g,' ');
    if(/short/i.test(told))b=b.replace(' It helped a lot.','').replace('Thanks, ','');
    return {look:look,out:talk(p,cap1(x.replace(/^(for|about|on|if|to|that)\s+/i,'')||title).slice(0,60),b,'Nothing from '+first+' on this since '+nice(day(YES))+'. The message is ready.',[first+', '+(/@example\.com/.test(p.e)?'Teams ':'mail ')+nice(day(YES))],/thank|tell|send/.test(v)?'done':'wait')};
  }
  return {look:[['search_mail',{query:title}],['calendar',{from:ymd(day(0)),to:ymd(day(7))}],['meetings',{query:title}]],out:own(title)};
}
async function claude(input,o){
  o=o||{};var q=String(input),m,sig=o.signal;
  if(/^You file notes/.test(q)){m=q.match(/\nNote: """([^]*)"""$/);await wait(1100,sig);return J({items:sort(m?m[1]:''),updates:[],dates:[],new_list:''});}
  if(/^You help .* choose/.test(q)){await wait(1500,sig);var a=[],re=/^- (t[\w]+): ([^\[\n]*)/gm;while((m=re.exec(q)))a.push([m[1],m[2]]);var W=[[/marco|stage quote/i,'The price holds until Friday'],[/photographer/i,'One tap, and Nadia can plan'],[/room|opening/i,'Freya cannot start without it'],[/podcast/i,'Friday is close']];return J({picks:W.map(function(w){var h=a.filter(function(x){return w[0].test(x[1]);})[0];return h&&{id:h[0],why:w[1]};}).filter(Boolean)});}
  if(/^You are Claude inside NEXT Up/.test(q)&&/HOW TO CHOOSE THE DAY/.test(q)){await wait(900,sig);return J({day:ymd(day(next(2,4))),why:'A week is fair for this one'});}
  if(/^You are Claude inside NEXT Up/.test(q)&&/"what":"what this is/.test(q)){
    var tt={};(o.tools||[]).forEach(function(t){tt[t.name]=t;});var ti=(q.match(/\nTitle: ([^\n]*)/)||[])[1]||'',w1=[['search_mail',{query:ti}],['calendar',{from:ymd(day(0)),to:ymd(day(7))}]];
    for(var j=0;j<w1.length;j++){if(tt[w1[j][0]])try{await tt[w1[j][0]].execute(w1[j][1],{signal:sig});}catch(e){}}
    await wait(500,sig);return J(story(ti));
  }
  if(/^You are Claude inside NEXT Up/.test(q)){
    var title=(q.match(/\nTitle: ([^\n]*)/)||[])[1]||'',told=(q.match(/\nAlex NOW SAYS: """([^]*?)"""/)||[])[1]||'',hint=(q.match(/\nWHAT TO DO NOW: ([^\n]*)/)||[])[1]||'',sc=scene(title,told,hint),tools={};(o.tools||[]).forEach(function(t){tools[t.name]=t;});
    await wait(500,sig);
    for(var i=0;i<sc.look.length;i++){var t=tools[sc.look[i][0]];if(!t)continue;try{await t.execute(sc.look[i][1],{signal:sig});}catch(e){}await wait(sc.look[i][0]==='meetings'?750:260,sig);}
    await wait(900,sig);return J(sc.out);
  }
  await wait(700,sig);return J({});
}
function J(x){return {text:JSON.stringify(x),truncated:false,modelTierApplied:'default'};}

/* ---------- the stand-in for window.claude ---------- */
var store=JSON.parse(JSON.stringify(F)),subs=[];
function cl(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x));}
function cut(p){var s=p.split('/');return [s.slice(0,-1).join('/'),s[s.length-1]];}
function cmp(a,b){return a===b?0:a==null?1:b==null?-1:a<b?-1:1;}
function snap(q){var a=Object.keys(store[q.c]||{}).map(function(id){return {id:id,d:store[q.c][id]};});q.w.forEach(function(w){a=a.filter(function(x){var y=x.d[w[0]],v=w[2];switch(w[1]){case'==':return y===v;case'!=':return y!==v;case'<':return y<v;case'<=':return y<=v;case'>':return y>v;case'>=':return y>=v;case'in':return v.indexOf(y)>=0;}return true;});});
  if(q.o){a.sort(function(x,y){return cmp(x.d[q.o[0]],y.d[q.o[0]]);});if(q.o[1]==='desc')a.reverse();}if(q.l)a=a.slice(0,q.l);
  var docs=a.map(function(x){return {id:x.id,exists:true,data:function(){return cl(x.d);},metadata:{fromCache:false,hasPendingWrites:false}};});return {docs:docs,size:docs.length,empty:!docs.length,docChanges:function(){return [];},metadata:{fromCache:false,hasPendingWrites:false}};}
function fire(c){subs.forEach(function(s){if(s.q.c===c&&!s.off)setTimeout(function(){if(!s.off)s.cb(snap(s.q));},5);});}
function merge(o,p){for(var k in p){var v=p[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))merge(o[k],v);else o[k]=v;}}
function col(c,w,o,l){var q={c:c,w:w||[],o:o||null,l:l||null};return {path:c,where:function(f,p,v){return col(c,q.w.concat([[f,p,v]]),o,l);},orderBy:function(f,d){return col(c,w,[f,d||'asc'],l);},limit:function(n){return col(c,w,o,n);},get:async function(){return snap(q);},
  onSnapshot:function(cb){var s={q:q,cb:cb,off:false};subs.push(s);setTimeout(function(){if(!s.off)cb(snap(q));},20);return function(){s.off=true;};},doc:function(id){return doc(c+'/'+(id||Math.random().toString(36).slice(2)));},add:async function(d){var r=doc(c+'/'+Math.random().toString(36).slice(2));await r.set(d);return r;}};}
function doc(p){var x=cut(p),c=x[0],id=x[1];function g(){return {id:id,exists:!!(store[c]||{})[id],data:function(){return cl((store[c]||{})[id]);},metadata:{}};}
  return {id:id,path:p,get:async function(){return g();},set:async function(d){(store[c]=store[c]||{})[id]=cl(d);fire(c);},update:async function(d){if(!(store[c]||{})[id])throw {code:'invalid_argument',message:'missing'};merge(store[c][id],cl(d));fire(c);},delete:async function(){if(store[c])delete store[c][id];fire(c);},acquire:async function(){return {acquired:true,version:1};},
    onSnapshot:function(cb){var s={q:{c:c,w:[],o:null,l:null},cb:function(){cb(g());},off:false};subs.push(s);setTimeout(s.cb,10);return function(){s.off=true;};},collection:function(n){return col(p+'/'+n);}};}
var H={p:[],f:[],s:[]},talking=null;
function tell(k,v){H[k].forEach(function(h){h(v);});}
var dictation={start:async function(){stop();var w=FILM.split(' '),i=0;tell('s',{state:'listening'});talking=setInterval(function(){i++;tell('p',{text:w.slice(0,i).join(' ')});if(i>=w.length){tell('f',{text:FILM});stop();parentSay('said');}},170);},stop:async function(){stop();},active:function(){return !!talking;},onPartial:function(h){H.p.push(h);return function(){};},onFinal:function(h){H.f.push(h);return function(){};},onState:function(h){H.s.push(h);return function(){};}};
function stop(){if(talking){clearInterval(talking);talking=null;}tell('s',{state:'idle',reason:'stopped'});}
function parentSay(w){try{if(window.parent!==window)window.parent.postMessage({nuDemo:w},location.origin);}catch(e){}}
var caps={db:{doc:doc,collection:function(c){return col(c);}},
  sample:Object.assign(claude,{limits:async function(){return {maxPromptBytes:262144,tools:{maxCount:32},modelTiers:['default','complex','quick'],webSearch:false};},json:async function(i,o){return JSON.parse((await claude(i,o)).text);}}),
  mcp:{listTools:async function(){return {servers:[]};},callTool:office,watchTool:function(){return function(){};},invalidate:async function(){},server:async function(){return {};},describeTool:async function(){throw {code:'bad_request'};}},
  permissions:{state:async function(){return 'granted';},request:async function(a){var o={};a.forEach(function(n){o[n]='granted';});return o;},manage:async function(){}},
  user:{id:async function(){return 'alex';},can:async function(){return true;},isOwner:async function(){return true;}},dictation:dictation};
window.claude={use:function(n){return new Promise(function(r){setTimeout(function(){r(caps[n]||null);},5);});}};

/* ---------- the tour: the app shows itself, until somebody touches it ---------- */
var saying=false,on=false,dot=null,foc=HTMLElement.prototype.focus;
HTMLElement.prototype.focus=function(o){if(!on)return foc.call(this,o);};   /* the page around keeps the keyboard while the tour runs */
/* inside another page a scroll stays inside this one: the page around must never jump */
if(self!==top)Element.prototype.scrollIntoView=function(o){var e=this,b=(o&&o.block)||'start',r=e.getBoundingClientRect();for(var p=e.parentElement;p&&p!==document.documentElement;p=p.parentElement){var y=getComputedStyle(p).overflowY;if((y==='auto'||y==='scroll')&&p.scrollHeight>p.clientHeight+1){var q=p.getBoundingClientRect(),d=b==='start'?r.top-q.top:b==='center'?r.top-q.top-(q.height-r.height)/2:r.top<q.top?r.top-q.top:r.bottom>q.bottom?r.bottom-q.bottom:0;p.scrollTop+=d;return;}}};
var loud=true;
function halt(e){if(e&&e.isTrusted===false)return;if(!on)return;on=false;window.NU.S.sound=loud;if(dot){dot.remove();dot=null;}parentSay('taken');}
['pointerdown','keydown','wheel','touchstart'].forEach(function(n){document.addEventListener(n,halt,{capture:true,passive:true});});
function here(q){var a=document.querySelectorAll(q);for(var i=0;i<a.length;i++){var b=a[i].getBoundingClientRect();if(b.width&&b.top>0&&b.top<innerHeight)return a[i];}return null;}
function rowBtn(re,w){var a=document.querySelectorAll('.row[data-id]');for(var i=0;i<a.length;i++)if(re.test(a[i].textContent)){var b=a[i].querySelector('.nx button');if(b&&(!w||w.test(b.textContent)))return b;}return null;}
async function press(b){
  if(!b||!on||!b.isConnected)return;
  if(!dot){dot=document.createElement('div');dot.setAttribute('aria-hidden','true');dot.style.cssText='position:fixed;z-index:999;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#FFCF33;border:4px solid #0A0A0A;box-shadow:0 0 0 2px #FFCF33;pointer-events:none;transform:translate('+Math.round(innerWidth*.5)+'px,'+Math.round(innerHeight+30)+'px)';document.body.appendChild(dot);await wait(60);}if(!on||!dot)return;
  b.scrollIntoView({block:'nearest'});await wait(60);var r=b.getBoundingClientRect(),x=r.left+r.width*.72,y=r.top+r.height*.6;
  dot.style.transition='transform .52s cubic-bezier(.3,0,.1,1)';dot.style.transform='translate('+x+'px,'+y+'px)';await wait(640);if(!on)return;
  dot.style.transition='none';dot.style.transform='translate('+x+'px,'+y+'px) scale(.62)';await wait(130);if(!on)return;b.click();await wait(110);if(dot)dot.style.transform='translate('+x+'px,'+y+'px)';
}
async function tour(){
  if(on)return;on=true;loud=window.NU.S.sound;window.NU.S.sound=false;   /* no sound that nobody asked for */
  async function step(find,ms,after){if(!on)return;var b=await until(function(){return !on||find();},ms);if(!on||!b||b===true)return;await press(b);if(on)await wait(after);}
  await window.NUDEMO.say(press);
  await step(function(){return rowBtn(/Marco/,/Mail/);},9000,2300);
  await step(function(){return here('.pane .gold');},2500,2300);
  if(on)window.NU.close();if(on)await wait(500);
  await step(function(){return rowBtn(/Lisbon/,/Accept/);},6000,1700);
  await step(function(){return rowBtn(/floor plan/,/Done/);},3000,1300);
  await step(function(){return rowBtn(/delegate list/,/Done/);},3000,2600);
  if(on){on=false;window.NU.S.sound=loud;if(dot){dot.remove();dot=null;}parentSay('shown');}
}

/* ---------- what the page around the demo may ask for ---------- */
function until(f,ms){return new Promise(function(ok){var t=Date.now();(function go(){var v=f();if(v||Date.now()-t>(ms||4000))ok(v);else setTimeout(go,60);})();});}
async function speak(hit){var N=window.NU;N.go('home');await wait(160);var b=await until(function(){return document.querySelector('.add .mic');},1500);if(!b){var plus=document.querySelector('.fab,[aria-label="Add a task"]');if(plus&&plus.tagName==='BUTTON'){if(hit)await hit(plus);else plus.click();b=await until(function(){return document.querySelector('.add .mic');});}}
    if(!b)return;if(hit){await hit(b);if(!on)return;}else b.click();await until(function(){return !talking&&/Lisbon/.test(window.NU.S.cap||'');},9000);await wait(700);var s=document.querySelector('.sheeta .send')||document.querySelector('.add .send');if(s){if(hit)await hit(s);else s.click();}}
window.NUDEMO={tour:tour,stop:function(){halt();},
  say:async function(hit){saying=true;try{await speak(hit);}finally{saying=false;}},
  tell:async function(words){var N=window.NU,was=saying;function marco(){return N.all('tasks').filter(function(x){return x.state==='open'&&/stage quote/i.test(x.title);})[0];}await until(function(){return !saying;},15000);if(was)await until(marco,6000);var t=marco();
    if(!t){var id=N.newTask({title:'Chase Marco about the stage quote',project:'summit',rank:Date.now(),move:N.normMove(Object.assign(stage(''),{by:'night'})),moveAt:new Date().toISOString()});t={id:id};await wait(200);}
    N.open(t.id);await wait(500);await until(function(){return !N.S.busy[t.id];},15000);N.solve(t.id,words);},
  run:function(){window.NU.go('home');setTimeout(function(){var b=Array.prototype.filter.call(document.querySelectorAll('button'),function(x){return /^Go through/.test(x.textContent.trim());})[0];if(b)b.click();},250);}
};
})();
