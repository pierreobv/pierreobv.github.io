/* NEXT Up. Tells the counter in the head of the page that someone took the package. No cookies. */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href$="NEXT-Up.zip"]');
  if(a&&window.AhrefsAnalytics)window.AhrefsAnalytics.sendEvent('download',{props:{button:a.closest('#get')?'steps':a.closest('.hero')?'top':'page'}});
});
