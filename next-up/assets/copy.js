/* NEXT Up, the copy buttons on the smaller pages. No libraries. */
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-copyid]');if(!b||b._t)return;
  var n=document.getElementById(b.getAttribute('data-copyid')),was=b.textContent;
  function say(w){b.textContent=w;b._t=setTimeout(function(){b.textContent=was;b._t=0;},1800);}
  try{navigator.clipboard.writeText(n.textContent).then(function(){say('Copied');},function(){say('Copying is blocked here');});}catch(x){say('Copying is blocked here');}
});
/* the days until a date */
[].forEach.call(document.querySelectorAll('[data-until]'),function(b){var n=Math.ceil((new Date(b.getAttribute('data-until')+'T23:59:59')-new Date())/864e5)-1,t=b.nextElementSibling;if(n<1)return;b.textContent=n;b.classList.add('big');t.textContent=(n===1?'day':'days')+' left';});
/* one button that holds the moving pictures */
document.documentElement.classList.add('js');
[].forEach.call(document.querySelectorAll('.halt'),function(b){b.addEventListener('click',function(){var on=document.body.classList.toggle('held');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Play the moving pictures':'Pause the moving pictures');});});
/* the button gives the file and shows on the same page what to do with it */
document.addEventListener('click',function(e){
  var a=e.target.closest('[data-next]'),n=a&&document.getElementById(a.getAttribute('data-next'));if(!n)return;
  setTimeout(function(){n.hidden=false;n.focus({preventScroll:true});n.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});},350);
});
