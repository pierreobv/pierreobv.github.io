/* NEXT Up, the copy buttons on the smaller pages. No libraries. */
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-copyid]');if(!b||b._t)return;
  var n=document.getElementById(b.getAttribute('data-copyid')),was=b.textContent;
  function say(w){b.textContent=w;b._t=setTimeout(function(){b.textContent=was;b._t=0;},1800);}
  try{navigator.clipboard.writeText(n.textContent).then(function(){say('Copied');},function(){say('Copying is blocked here');});}catch(x){say('Copying is blocked here');}
});
