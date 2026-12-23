/* Shared navigation, also used on the generated guides and service area pages. */
(function(d) {
  var b=d.querySelector('.inner-burger'),menu=d.getElementById('inside');
  if(!b||!menu)return;
  function show(open){
    b.setAttribute('aria-expanded',String(open));
    menu.classList.toggle('open',open);
  }
  b.onclick=function(){show(!menu.classList.contains('open'));};
  d.addEventListener('click',function(e){if(!b.contains(e.target))show(false);});
  d.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&menu.classList.contains('open')){show(false);b.focus();}
  });
  d.addEventListener('focusin',function(e){
    if(!b.contains(e.target)&&!menu.contains(e.target))show(false);
  });
  b.classList.add('ready');
})(document);
